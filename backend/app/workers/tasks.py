import uuid
from datetime import datetime, timezone

from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker

from app.core.config import get_settings
from app.models.activity_log import ActivityLog
from app.models.enums import NotificationChannel, NotificationStatus
from app.models.maintenance_request import MaintenanceRequest
from app.models.notification import NotificationOutbox
from app.models.property import Property
from app.models.unit import Unit
from app.models.user import User
from app.workers.celery_app import celery_app

settings = get_settings()
sync_engine = create_engine(settings.database_url_sync, pool_pre_ping=True)
SessionLocal = sessionmaker(bind=sync_engine, class_=Session, autoflush=False, autocommit=False)


def _log(session: Session, entity_type: str, entity_id: uuid.UUID, action: str, payload: dict | None) -> None:
    session.add(
        ActivityLog(
            entity_type=entity_type,
            entity_id=entity_id,
            actor_user_id=None,
            action=action,
            payload=payload,
        )
    )


def _enqueue_notification(session: Session, *, channel: NotificationChannel, recipient: str, template_key: str, payload: dict) -> None:
    session.add(
        NotificationOutbox(
            channel=channel,
            recipient=recipient,
            template_key=template_key,
            payload=payload,
            status=NotificationStatus.SENT,
            sent_at=datetime.now(timezone.utc),
        )
    )


@celery_app.task(name="fixflow.process_new_request")
def process_new_request(request_id: str) -> None:
    """Post-intake automation stub: marks request submitted and records mock notifications."""
    rid = uuid.UUID(request_id)
    with SessionLocal() as session:
        req = session.get(MaintenanceRequest, rid)
        if req is None:
            return

        if req.is_emergency:
            req.needs_human_review = True

        unit = session.get(Unit, req.unit_id)
        if unit is None:
            session.commit()
            return

        prop = session.get(Property, unit.property_id)
        manager: User | None = None
        if prop is not None:
            manager = session.get(User, prop.manager_user_id)

        tenant = session.get(User, req.tenant_user_id)

        _log(
            session,
            "maintenance_request",
            req.id,
            "automation_processed",
            {"is_emergency": req.is_emergency, "category": req.category.value},
        )

        if tenant and tenant.email:
            _enqueue_notification(
                session,
                channel=NotificationChannel.EMAIL,
                recipient=tenant.email,
                template_key="tenant_request_received",
                payload={"request_id": str(req.id), "title": req.title},
            )

        if manager and manager.email:
            template = "manager_emergency" if req.is_emergency else "manager_new_request"
            _enqueue_notification(
                session,
                channel=NotificationChannel.EMAIL,
                recipient=manager.email,
                template_key=template,
                payload={"request_id": str(req.id), "title": req.title, "urgency": req.urgency.value},
            )

        session.commit()


@celery_app.task(name="fixflow.ping")
def ping() -> str:
    return "pong"
