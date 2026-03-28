import uuid
from datetime import datetime

from pydantic import BaseModel, Field


class PropertyCreate(BaseModel):
    name: str = Field(min_length=1, max_length=255)
    address_line1: str
    city: str
    state: str
    postal_code: str


class PropertyOut(BaseModel):
    id: uuid.UUID
    manager_user_id: uuid.UUID
    name: str
    address_line1: str
    city: str
    state: str
    postal_code: str
    created_at: datetime

    model_config = {"from_attributes": True}


class UnitCreate(BaseModel):
    label: str = Field(min_length=1, max_length=64)
    tenant_user_id: uuid.UUID | None = None


class UnitOut(BaseModel):
    id: uuid.UUID
    property_id: uuid.UUID
    label: str
    tenant_user_id: uuid.UUID | None
    created_at: datetime

    model_config = {"from_attributes": True}
