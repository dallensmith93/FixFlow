from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.deps import require_roles
from app.models.enums import UserRole
from app.models.user import User
from app.models.vendor import Vendor
from app.schemas.vendor import VendorCreate, VendorOut

router = APIRouter(prefix="/vendors", tags=["vendors"])


@router.get("", response_model=list[VendorOut])
async def list_vendors(
    db: AsyncSession = Depends(get_db),
    current: User = Depends(require_roles(UserRole.MANAGER)),
) -> list[Vendor]:
    result = await db.execute(select(Vendor).where(Vendor.is_active.is_(True)))
    return list(result.scalars().all())


@router.post("", response_model=VendorOut, status_code=status.HTTP_201_CREATED)
async def create_vendor(
    body: VendorCreate,
    db: AsyncSession = Depends(get_db),
    current: User = Depends(require_roles(UserRole.MANAGER)),
) -> Vendor:
    if body.linked_user_id is not None:
        u = await db.get(User, body.linked_user_id)
        if u is None or u.role != UserRole.VENDOR:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid vendor user")

    vendor = Vendor(
        name=body.name,
        email=body.email,
        phone=body.phone,
        specialties=body.specialties,
        linked_user_id=body.linked_user_id,
    )
    db.add(vendor)
    await db.commit()
    await db.refresh(vendor)
    return vendor
