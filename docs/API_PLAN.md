# FixFlow — API plan (Phase 1)

Base URL: `/api/v1`. JSON only. Errors: RFC7807-style `{ "detail": "..." }` or validation errors from Pydantic.

## Auth

- **POST** `/auth/register` — create user (dev-friendly; production would invite-only).
- **POST** `/auth/login` — OAuth2 password form → JWT access token.
- **GET** `/auth/me` — current user from Bearer token.

## Properties & units (manager)

- **GET** `/properties` — list for current manager.
- **POST** `/properties` — create.
- **GET** `/properties/{id}/units` — list units.
- **POST** `/properties/{id}/units` — create unit.

## Maintenance requests (tenant + manager read)

- **POST** `/requests` — tenant creates request (title, description, unit_id, optional photo URLs).
- **GET** `/requests` — tenant: own; manager: managed properties.
- **GET** `/requests/{id}` — detail + linked work order if any.

## Work orders

- **POST** `/work-orders` — create from request (internal or manager); scaffold may auto-create via service.
- **GET** `/work-orders` — filter by status, vendor, property.
- **PATCH** `/work-orders/{id}` — status, vendor_id, scheduled_at.

## Vendors

- **GET** `/vendors` — list active.
- **POST** `/vendors` — manager creates vendor.

## Notifications (mock)

- **GET** `/notifications` — recent outbox rows (admin/manager).
- **POST** `/internal/notifications/enqueue` — internal/Celery only (API key or disabled in prod).

## Health

- **GET** `/health` — liveness.
- **GET** `/health/ready` — DB connectivity.

## Future (Phases 3–6)

- WebSocket or SSE for chat intake.
- **POST** `/requests/{id}/messages` for conversational turns.
- Signed upload URLs for photos (S3-compatible).

## Versioning

- Prefix `/api/v1`; breaking changes bump v2.
