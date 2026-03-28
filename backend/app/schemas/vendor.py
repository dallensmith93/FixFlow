import uuid
from datetime import datetime

from pydantic import BaseModel, Field


class VendorCreate(BaseModel):
    name: str = Field(min_length=1, max_length=255)
    email: str | None = None
    phone: str | None = None
    specialties: list[str] = Field(default_factory=list)
    linked_user_id: uuid.UUID | None = None


class VendorOut(BaseModel):
    id: uuid.UUID
    linked_user_id: uuid.UUID | None
    name: str
    email: str | None
    phone: str | None
    specialties: list[str]
    is_active: bool
    created_at: datetime

    model_config = {"from_attributes": True}
