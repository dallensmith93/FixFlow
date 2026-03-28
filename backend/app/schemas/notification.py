import uuid
from datetime import datetime

from pydantic import BaseModel

from app.models.enums import NotificationChannel, NotificationStatus


class NotificationOut(BaseModel):
    id: uuid.UUID
    channel: NotificationChannel
    recipient: str
    template_key: str
    payload: dict | None
    status: NotificationStatus
    created_at: datetime
    sent_at: datetime | None

    model_config = {"from_attributes": True}
