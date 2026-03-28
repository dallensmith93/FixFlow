import uuid

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.deps import require_roles
from app.models.enums import UserRole, WorkOrderStatus
from app.models.maintenance_request import MaintenanceRequest
from app.models.property import Property
from app.models.unit import Unit
from app.models.user import User
from app.models.vendor import Vendor
from app.models.work_order import WorkOrder
from app.schemas.work_order import WorkOrderCreate, WorkOrderOut, WorkOrderPatch

router = APIRouter(prefix="/work-orders", tags=["work-orders"])


async def _manager_owns_request(db: AsyncSession, request_id: uuid.UUID, manager_id: uuid.UUID) -> bool:
    req = await db.get(MaintenanceRequest, request_id)
    if req is None:
        return False
    unit = await db.get(Unit, req.unit_id)
    if unit is None:
        return False
    prop = await db.get(Property, unit.property_id)
    return prop is not None and prop.manager_user_id == manager_id


@router.post("", response_model=WorkOrderOut, status_code=status.HTTP_201_CREATED)
async def create_work_order(
    body: WorkOrderCreate,
    db: AsyncSession = Depends(get_db),
    current: User = Depends(require_roles(UserRole.MANAGER)),
) -> WorkOrder:
    if not await _manager_owns_request(db, body.request_id, current.id):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Request not found")

    existing = await db.execute(select(WorkOrder).where(WorkOrder.request_id == body.request_id))
    if existing.scalar_one_or_none() is not None:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Work order already exists")

    wo = WorkOrder(
        request_id=body.request_id,
        vendor_id=body.vendor_id,
        status=WorkOrderStatus.OPEN if body.vendor_id is None else WorkOrderStatus.ASSIGNED,
        summary=body.summary,
    )
    db.add(wo)

    req = await db.get(MaintenanceRequest, body.request_id)
    if req is not None:
        from app.models.enums import RequestStatus

        req.status = RequestStatus.WORK_ORDER_CREATED

    await db.commit()
    await db.refresh(wo)
    return wo


@router.get("", response_model=list[WorkOrderOut])
async def list_work_orders(
    db: AsyncSession = Depends(get_db),
    current: User = Depends(require_roles(UserRole.MANAGER, UserRole.VENDOR)),
) -> list[WorkOrder]:
    if current.role == UserRole.MANAGER:
        result = await db.execute(
            select(WorkOrder)
            .join(MaintenanceRequest, WorkOrder.request_id == MaintenanceRequest.id)
            .join(Unit, MaintenanceRequest.unit_id == Unit.id)
            .join(Property, Unit.property_id == Property.id)
            .where(Property.manager_user_id == current.id)
        )
        return list(result.scalars().all())

    result = await db.execute(
        select(WorkOrder)
        .join(Vendor, WorkOrder.vendor_id == Vendor.id)
        .where(Vendor.linked_user_id == current.id)
    )
    return list(result.scalars().all())


@router.patch("/{work_order_id}", response_model=WorkOrderOut)
async def patch_work_order(
    work_order_id: uuid.UUID,
    body: WorkOrderPatch,
    db: AsyncSession = Depends(get_db),
    current: User = Depends(require_roles(UserRole.MANAGER)),
) -> WorkOrder:
    wo = await db.get(WorkOrder, work_order_id)
    if wo is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Work order not found")

    if not await _manager_owns_request(db, wo.request_id, current.id):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Work order not found")

    if body.status is not None:
        wo.status = body.status
    if body.vendor_id is not None:
        wo.vendor_id = body.vendor_id
    if body.scheduled_at is not None:
        wo.scheduled_at = body.scheduled_at
    if body.summary is not None:
        wo.summary = body.summary

    await db.commit()
    await db.refresh(wo)
    return wo
