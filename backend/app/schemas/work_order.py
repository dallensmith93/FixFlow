import uuid
from datetime import datetime

from pydantic import BaseModel

from app.models.enums import WorkOrderStatus


class WorkOrderCreate(BaseModel):
    request_id: uuid.UUID
    summary: str | None = None
    vendor_id: uuid.UUID | None = None


class WorkOrderPatch(BaseModel):
    status: WorkOrderStatus | None = None
    vendor_id: uuid.UUID | None = None
    scheduled_at: datetime | None = None
    summary: str | None = None


class WorkOrderOut(BaseModel):
    id: uuid.UUID
    request_id: uuid.UUID
    vendor_id: uuid.UUID | None
    status: WorkOrderStatus
    scheduled_at: datetime | None
    summary: str | None
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}
