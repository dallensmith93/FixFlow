# FixFlow — Database plan (Phase 1)

## Principles

- PostgreSQL is the source of truth for requests, work orders, assignments, and notification audit trail.
- Use UUID primary keys for external-safe references.
- Timestamps in UTC (`timestamptz`).
- Soft deletes only where legally required (v1: hard deletes + audit log).

## Entity-relationship (conceptual)

- `users` — all roles (tenant, vendor contact, manager); `role` enum.
- `properties` — owned/managed by a manager user.
- `units` — belong to a property; optional `tenant_user_id` for current occupant.
- `vendors` — contractor records; `specialties[]` for routing.
- `maintenance_requests` — intake record + AI fields + status.
- `work_orders` — created from a request; vendor assignment and schedule.
- `activity_logs` — append-only events for dashboards (status changes, notifications).
- `notification_outbox` — queued/sent mock notifications (channel, payload, status).

## Table notes

### `users`

| Column | Type | Notes |
|--------|------|--------|
| id | UUID PK | |
| email | citext unique | |
| hashed_password | text | bcrypt |
| role | enum | tenant, vendor, manager, admin |
| full_name | text | |
| is_active | boolean | default true |
| created_at | timestamptz | |

### `properties`

| Column | Type | Notes |
|--------|------|--------|
| id | UUID PK | |
| manager_user_id | UUID FK → users | |
| name | text | |
| address_line1, city, state, postal_code | text | |

### `units`

| Column | Type | Notes |
|--------|------|--------|
| id | UUID PK | |
| property_id | UUID FK | |
| label | text | e.g. “204B” |
| tenant_user_id | UUID FK nullable | current tenant |

### `vendors`

| Column | Type | Notes |
|--------|------|--------|
| id | UUID PK | |
| name | text | |
| email, phone | text nullable | |
| specialties | text[] | subset of category enum |
| is_active | boolean | |

### `maintenance_requests`

| Column | Type | Notes |
|--------|------|--------|
| id | UUID PK | |
| tenant_user_id | UUID FK | |
| unit_id | UUID FK | |
| title | text | |
| description | text | |
| category | enum | plumbing, hvac, … |
| urgency | enum | routine … emergency |
| status | enum | draft, submitted, triaging, work_order_created, closed, cancelled |
| photo_urls | jsonb | array of strings |
| ai_confidence | float nullable | 0–1 |
| needs_human_review | boolean | default false |
| is_emergency | boolean | default false |
| created_at, updated_at | timestamptz | |

### `work_orders`

| Column | Type | Notes |
|--------|------|--------|
| id | UUID PK | |
| request_id | UUID FK unique | 1:1 v1 |
| vendor_id | UUID FK nullable | |
| status | enum | draft, open, assigned, scheduled, in_progress, completed, cancelled |
| scheduled_at | timestamptz nullable | |
| summary | text | AI or manager |
| created_at, updated_at | timestamptz | |

### `activity_logs`

| Column | Type | Notes |
|--------|------|--------|
| id | UUID PK | |
| entity_type | text | request, work_order, user |
| entity_id | UUID | |
| actor_user_id | UUID FK nullable | system if null |
| action | text | created, status_changed, notification_sent |
| payload | jsonb | |
| created_at | timestamptz | |

### `notification_outbox`

| Column | Type | Notes |
|--------|------|--------|
| id | UUID PK | |
| channel | enum | email, sms |
| recipient | text | email or phone |
| template_key | text | e.g. manager_new_request |
| payload | jsonb | |
| status | enum | pending, sent, failed |
| created_at, sent_at | timestamptz nullable | |

## Indexes (v1)

- `maintenance_requests (unit_id, created_at DESC)`
- `maintenance_requests (status) WHERE needs_human_review = true`
- `work_orders (vendor_id, status)`
- `activity_logs (entity_type, entity_id, created_at DESC)`

## Migrations

- Alembic revision chain from day one; enums implemented as PostgreSQL ENUM or VARCHAR + check (scaffold uses SQLAlchemy Enum).
