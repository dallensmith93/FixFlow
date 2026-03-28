import uuid
from datetime import datetime

from pydantic import BaseModel, Field

from app.models.enums import MaintenanceCategory, RequestStatus, Urgency


class MaintenanceRequestCreate(BaseModel):
    unit_id: uuid.UUID
    title: str = Field(min_length=1, max_length=500)
    description: str
    category: MaintenanceCategory
    urgency: Urgency
    photo_urls: list[str] | None = None


class MaintenanceRequestOut(BaseModel):
    id: uuid.UUID
    tenant_user_id: uuid.UUID
    unit_id: uuid.UUID
    title: str
    description: str
    category: MaintenanceCategory
    urgency: Urgency
    status: RequestStatus
    photo_urls: list[str] | None
    ai_confidence: float | None
    needs_human_review: bool
    is_emergency: bool
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}
