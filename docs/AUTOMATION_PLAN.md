# FixFlow — Automation plan (Phase 1)

## Runtime

- **Celery** workers with **Redis** broker and result backend (simple tasks; result optional).
- FastAPI enqueues jobs after key domain events (request submitted, work order assigned, emergency flagged).

## Jobs (v1)

| Task name | Trigger | Behavior |
|-----------|---------|----------|
| `process_new_request` | Request created / submitted | Run classification + urgency + emergency heuristics (stub or LLM later); update request; maybe create work order; log activity |
| `notify_manager` | Emergency or new high-urgency request | Insert `notification_outbox` row (email mock) |
| `notify_tenant_request_received` | Request accepted | Outbox: tenant confirmation |
| `notify_vendor_assignment` | Work order assigned | Outbox: vendor job summary |
| `send_due_reminders` | Cron (beat) every N minutes | Remind vendor/manager of upcoming `scheduled_at` windows |

## Vendor scheduling logic (v1 rules)

1. Map `maintenance_requests.category` → required vendor `specialties` overlap.
2. Filter `vendors.is_active = true`.
3. Prefer vendors with fewer open `work_orders` in last 7 days (load balancing).
4. If none match: set `needs_human_review`, notify manager with “no vendor match”.
5. Emergency: filter vendors with `emergency_eligible` flag (add column later); v1 uses same list with priority sort.

## Notification events

| Event key | Recipients | Channel | When |
|-----------|------------|---------|------|
| `tenant_request_received` | Tenant | email/sms mock | After successful intake |
| `manager_new_request` | Property manager | email/sms mock | New submitted request |
| `manager_emergency` | Property manager | email/sms mock | Emergency detector true |
| `tenant_emergency_ack` | Tenant | sms mock | Safety copy + next steps |
| `vendor_new_assignment` | Vendor | email mock | Work order assigned |
| `tenant_schedule_update` | Tenant | email mock | `scheduled_at` set/changed |
| `manager_review_required` | Manager | email mock | Low confidence or ambiguous category |

## Idempotency

- Jobs keyed by `request_id` + task name in Celery `task_id` or dedupe table (future). v1: best-effort.

## Observability (future)

- Structured logs, OpenTelemetry traces from API → worker.

## Local development

- `docker compose up -d` for Postgres + Redis.
- Worker: `celery -A app.workers.celery_app worker -l info`.
- Optional beat: `celery -A app.workers.celery_app beat -l info`.
