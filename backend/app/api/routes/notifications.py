from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.deps import require_roles
from app.models.enums import UserRole
from app.models.notification import NotificationOutbox
from app.models.user import User
from app.schemas.notification import NotificationOut

router = APIRouter(prefix="/notifications", tags=["notifications"])


@router.get("", response_model=list[NotificationOut])
async def list_notifications(
    db: AsyncSession = Depends(get_db),
    current: User = Depends(require_roles(UserRole.MANAGER, UserRole.ADMIN)),
    limit: int = 50,
) -> list[NotificationOutbox]:
    result = await db.execute(
        select(NotificationOutbox).order_by(NotificationOutbox.created_at.desc()).limit(min(limit, 200))
    )
    return list(result.scalars().all())
