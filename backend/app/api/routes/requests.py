import uuid

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.deps import get_current_user, require_roles
from app.models.enums import RequestStatus, UserRole, Urgency
from app.models.maintenance_request import MaintenanceRequest
from app.models.property import Property
from app.models.unit import Unit
from app.models.user import User
from app.schemas.maintenance import MaintenanceRequestCreate, MaintenanceRequestOut
from app.workers.tasks import process_new_request

router = APIRouter(prefix="/requests", tags=["requests"])


async def _tenant_owns_unit(db: AsyncSession, unit_id: uuid.UUID, tenant_id: uuid.UUID) -> bool:
    unit = await db.get(Unit, unit_id)
    return unit is not None and unit.tenant_user_id == tenant_id


@router.post("", response_model=MaintenanceRequestOut, status_code=status.HTTP_201_CREATED)
async def create_request(
    body: MaintenanceRequestCreate,
    db: AsyncSession = Depends(get_db),
    current: User = Depends(require_roles(UserRole.TENANT)),
) -> MaintenanceRequest:
    if not await _tenant_owns_unit(db, body.unit_id, current.id):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Unit not assigned to tenant")

    is_emergency = body.urgency == Urgency.EMERGENCY

    req = MaintenanceRequest(
        tenant_user_id=current.id,
        unit_id=body.unit_id,
        title=body.title,
        description=body.description,
        category=body.category,
        urgency=body.urgency,
        status=RequestStatus.SUBMITTED,
        photo_urls=body.photo_urls,
        ai_confidence=None,
        needs_human_review=is_emergency,
        is_emergency=is_emergency,
    )
    db.add(req)
    await db.commit()
    await db.refresh(req)

    process_new_request.delay(str(req.id))

    return req


@router.get("", response_model=list[MaintenanceRequestOut])
async def list_requests(
    db: AsyncSession = Depends(get_db),
    current: User = Depends(get_current_user),
) -> list[MaintenanceRequest]:
    if current.role == UserRole.TENANT:
        result = await db.execute(
            select(MaintenanceRequest).where(MaintenanceRequest.tenant_user_id == current.id)
        )
        return list(result.scalars().all())

    if current.role in (UserRole.MANAGER, UserRole.ADMIN):
        result = await db.execute(
            select(MaintenanceRequest)
            .join(Unit, MaintenanceRequest.unit_id == Unit.id)
            .join(Property, Unit.property_id == Property.id)
            .where(Property.manager_user_id == current.id)
        )
        return list(result.scalars().all())

    raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Role cannot list requests")


@router.get("/{request_id}", response_model=MaintenanceRequestOut)
async def get_request(
    request_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current: User = Depends(get_current_user),
) -> MaintenanceRequest:
    req = await db.get(MaintenanceRequest, request_id)
    if req is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Request not found")

    if current.role == UserRole.TENANT and req.tenant_user_id != current.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Request not found")

    if current.role == UserRole.MANAGER:
        unit = await db.get(Unit, req.unit_id)
        if unit is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Request not found")
        prop = await db.get(Property, unit.property_id)
        if prop is None or prop.manager_user_id != current.id:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Request not found")

    return req
