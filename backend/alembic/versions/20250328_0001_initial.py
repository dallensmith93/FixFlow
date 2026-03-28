"""Initial schema (create_all for scaffold).

Revision ID: 0001
Revises:
Create Date: 2025-03-28

"""

from typing import Union

from alembic import op

from app.db.base import Base

# Populate metadata
from app.models import (  # noqa: F401
    ActivityLog,
    MaintenanceRequest,
    NotificationOutbox,
    Property,
    Unit,
    User,
    Vendor,
    WorkOrder,
)

revision: str = "0001"
down_revision: Union[str, None] = None
branch_labels: Union[str, None] = None
depends_on: Union[str, None] = None


def upgrade() -> None:
    bind = op.get_bind()
    Base.metadata.create_all(bind=bind)


def downgrade() -> None:
    bind = op.get_bind()
    Base.metadata.drop_all(bind=bind)
