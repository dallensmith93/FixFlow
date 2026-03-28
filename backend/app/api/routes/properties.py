import uuid

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.deps import require_roles
from app.models.enums import UserRole
from app.models.property import Property
from app.models.unit import Unit
from app.models.user import User
from app.schemas.property import PropertyCreate, PropertyOut, UnitCreate, UnitOut

router = APIRouter(prefix="/properties", tags=["properties"])


@router.get("", response_model=list[PropertyOut])
async def list_properties(
    db: AsyncSession = Depends(get_db),
    current: User = Depends(require_roles(UserRole.MANAGER)),
) -> list[Property]:
    result = await db.execute(select(Property).where(Property.manager_user_id == current.id))
    return list(result.scalars().all())


@router.post("", response_model=PropertyOut, status_code=status.HTTP_201_CREATED)
async def create_property(
    body: PropertyCreate,
    db: AsyncSession = Depends(get_db),
    current: User = Depends(require_roles(UserRole.MANAGER)),
) -> Property:
    prop = Property(
        manager_user_id=current.id,
        name=body.name,
        address_line1=body.address_line1,
        city=body.city,
        state=body.state,
        postal_code=body.postal_code,
    )
    db.add(prop)
    await db.commit()
    await db.refresh(prop)
    return prop


@router.get("/{property_id}/units", response_model=list[UnitOut])
async def list_units(
    property_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current: User = Depends(require_roles(UserRole.MANAGER)),
) -> list[Unit]:
    prop = await db.get(Property, property_id)
    if prop is None or prop.manager_user_id != current.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Property not found")

    result = await db.execute(select(Unit).where(Unit.property_id == property_id))
    return list(result.scalars().all())


@router.post("/{property_id}/units", response_model=UnitOut, status_code=status.HTTP_201_CREATED)
async def create_unit(
    property_id: uuid.UUID,
    body: UnitCreate,
    db: AsyncSession = Depends(get_db),
    current: User = Depends(require_roles(UserRole.MANAGER)),
) -> Unit:
    prop = await db.get(Property, property_id)
    if prop is None or prop.manager_user_id != current.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Property not found")

    if body.tenant_user_id is not None:
        tenant = await db.get(User, body.tenant_user_id)
        if tenant is None or tenant.role != UserRole.TENANT:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid tenant user")

    unit = Unit(property_id=property_id, label=body.label, tenant_user_id=body.tenant_user_id)
    db.add(unit)
    await db.commit()
    await db.refresh(unit)
    return unit
