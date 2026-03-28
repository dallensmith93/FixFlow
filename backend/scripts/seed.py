"""Seed demo users, property, unit, and vendor. Run from repo root: python backend/scripts/seed.py"""

from __future__ import annotations

import sys
import uuid
from pathlib import Path

# Ensure `app` package resolves when run as script
_BACKEND = Path(__file__).resolve().parents[1]
if str(_BACKEND) not in sys.path:
    sys.path.insert(0, str(_BACKEND))

from sqlalchemy import create_engine, select
from sqlalchemy.orm import Session, sessionmaker

from app.core.security import get_password_hash
from app.models.enums import MaintenanceCategory, UserRole
from app.models.property import Property
from app.models.unit import Unit
from app.models.user import User
from app.models.vendor import Vendor


def main() -> None:
    from app.core.config import get_settings

    settings = get_settings()
    engine = create_engine(settings.database_url_sync, pool_pre_ping=True)
    SessionLocal = sessionmaker(bind=engine, class_=Session)

    demo_password = "password123"

    with SessionLocal() as session:
        def ensure_user(email: str, full_name: str, role: UserRole) -> User:
            existing = session.execute(select(User).where(User.email == email)).scalar_one_or_none()
            if existing:
                return existing
            u = User(
                email=email,
                hashed_password=get_password_hash(demo_password),
                full_name=full_name,
                role=role,
            )
            session.add(u)
            session.flush()
            return u

        manager = ensure_user("manager@fixflow.local", "Alex Manager", UserRole.MANAGER)
        tenant = ensure_user("tenant@fixflow.local", "Taylor Tenant", UserRole.TENANT)
        vendor_user = ensure_user("vendor@fixflow.local", "Vince Vendor", UserRole.VENDOR)
        session.commit()

        prop = session.execute(select(Property).where(Property.manager_user_id == manager.id)).scalar_one_or_none()
        if prop is None:
            prop = Property(
                manager_user_id=manager.id,
                name="Riverfront Commons",
                address_line1="100 Main St",
                city="Austin",
                state="TX",
                postal_code="78701",
            )
            session.add(prop)
            session.flush()

        unit = session.execute(select(Unit).where(Unit.property_id == prop.id).limit(1)).scalar_one_or_none()
        if unit is None:
            unit = Unit(property_id=prop.id, label="204B", tenant_user_id=tenant.id)
            session.add(unit)
            session.flush()
        elif unit.tenant_user_id != tenant.id:
            unit.tenant_user_id = tenant.id

        vendor = session.execute(select(Vendor).where(Vendor.linked_user_id == vendor_user.id)).scalar_one_or_none()
        if vendor is None:
            vendor = Vendor(
                linked_user_id=vendor_user.id,
                name="FixFlow Preferred Plumbing",
                email="dispatch@fixflow-plumbing.local",
                phone="555-0100",
                specialties=[MaintenanceCategory.PLUMBING.value, MaintenanceCategory.GENERAL_REPAIR.value],
            )
            session.add(vendor)

        session.commit()

        print("Seed complete. Demo password for all accounts:", demo_password)
        print("  Manager:  manager@fixflow.local")
        print("  Tenant:   tenant@fixflow.local")
        print("  Vendor:   vendor@fixflow.local")
        print("  Unit ID: ", unit.id)


if __name__ == "__main__":
    main()
