# FixFlow — Product specification (Phase 1)

## Vision

FixFlow is an AI maintenance coordinator for property managers. Tenants report issues by text, form, or chat. The system classifies the issue, scores urgency, detects emergencies, gathers missing details, creates work orders, routes to the right vendor type, notifies the manager, and keeps the tenant updated—mostly without human touch, with explicit fallbacks when confidence is low.

## Core personas

| Persona | Goals | Primary surfaces |
|--------|--------|------------------|
| **Tenant** | Fast resolution, clarity on timing, safety in emergencies | Mobile-friendly form, SMS-style thread, optional chat |
| **Property manager** | Oversight, compliance, cost control, vendor performance | Dashboard: queue, emergencies, assignments, audit trail |
| **Vendor / contractor** | Clear scope, access instructions, schedule, fewer callbacks | Dashboard or deep links: assigned jobs, schedule, status updates |
| **Operations / admin (internal)** | Rules, integrations, model prompts, escalation policies | Future: admin console; scaffold: seed data + env |

## User journeys (happy paths)

1. **Tenant → work order (routine)**  
   Tenant submits issue (form or chat) → AI classifies category and non-emergency urgency → optional follow-up questions (location, photos, “can you shut off water?”) → work order created → vendor type suggested → manager notified → vendor assigned (auto or manager confirm, configurable later) → tenant receives “received / scheduled” updates.

2. **Tenant → emergency**  
   Same intake → emergency detector fires (gas smell, sparking, flooding, no heat in freezing conditions, etc.) → immediate manager + tenant messaging with safety script → work order marked emergency → on-call vendor or manager override → escalated notifications.

3. **Manager triage**  
   Manager opens dashboard → sees new requests, confidence scores, and “needs review” queue → approves routing or reassigns vendor → activity log records decision.

4. **Vendor execution**  
   Vendor sees assigned work order → confirms or proposes window → completes job → status flows back to tenant and manager.

## Workflows (system)

```mermaid
flowchart LR
  subgraph intake[Intake]
    A[Form / SMS / Chat]
  end
  subgraph ai[AI layer]
    B[Classify + urgency]
    C[Emergency check]
    D[Follow-up Q&A]
  end
  subgraph core[Core]
    E[(PostgreSQL)]
    F[Work order]
    G[Vendor routing]
  end
  subgraph auto[Automation]
    H[Celery jobs]
    I[Email/SMS mocks]
  end
  A --> B --> C
  C -->|emergency| I
  C -->|not emergency| D
  D --> F
  F --> G --> H
  H --> I
  F --> E
```

## Business rules (v1)

- Every maintenance request must be tied to a **unit** (and thus a **property**) and a **tenant** identity (authenticated or tokenized guest flow in later phases).
- **Categories** (v1): `plumbing`, `hvac`, `electrical`, `appliance`, `lockout`, `general_repair`.
- **Urgency** (v1): `routine`, `soon`, `urgent`, `emergency`. Emergency always triggers manager notification and blocks “silent” auto-close.
- **Confidence**: Store `ai_confidence` (0–1). If below threshold (e.g. 0.65) or model flags ambiguity, set `needs_human_review = true` and enqueue manager notification.
- **Lockouts**: Often urgent but not always “property damage”; default `urgent`, never auto-downgrade without explicit tenant confirmation.
- **Duplicate suppression** (later): Same unit + similar description within N hours → merge or link; scaffold leaves hook via `external_ref` / metadata JSON.

## Emergency scenarios (non-exhaustive)

| Signal (keywords / intent) | Action |
|---------------------------|--------|
| Gas smell / “rotten egg” | Emergency; tell tenant to leave and call 911 / utility; notify manager immediately |
| Active flooding / burst pipe | Emergency; water shutoff instructions; manager + plumbing vendor |
| Electrical sparking / burning smell | Emergency; power safety; manager + electrical |
| No heat when outside below policy threshold | Emergency or urgent per regional rule (config) |
| Fire / smoke | Emergency; 911 script; manager |
| Carbon monoxide alarm | Emergency; evacuate script; manager |

## Edge cases

- **Incomplete location**: Do not assign vendor until unit/area confirmed unless emergency override with best-effort dispatch notes.
- **Tenant unavailable**: Schedule proposals expire; notify manager after TTL.
- **Vendor declines**: Reassign next vendor by specialty + SLA; notify manager if pool empty.
- **After-hours**: Route to on-call vendor list; if none, manager escalation.
- **Abusive / spam content**: Rate limit intake; quarantine for review.
- **Photo uploads**: Virus scan / size limits in production; v1 validates MIME and size only.
- **Conflicting tenant stories**: Manager review; do not auto-resolve liability.

## Success metrics (for later instrumentation)

- Time to first response, time to vendor assignment, emergency detection precision/recall (human-labeled set), tenant CSAT, manager override rate.

## Out of scope (v1 scaffold)

- Real SMS/email providers (mocks only).  
- Mobile native apps.  
- Payments and invoicing.  
- Full RAG over building manuals (optional future).
