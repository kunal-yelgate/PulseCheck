# PulseCheck — Implementation Plan

Status: engineering baseline for implementation. Product: Intelligent API Monitoring, Incident Management & Root-Cause Analysis.

## 1. Product outcome
PulseCheck enables developers and teams to create workspaces, register HTTP/HTTPS API monitors, schedule checks, inspect availability and latency history, detect and manage incidents, receive alerts, and request evidence-grounded AI investigation. AI causes are hypotheses, not verified diagnoses.

## 2. Scope

### MVP — dependable monitoring core
- React + TypeScript client; Express + TypeScript API.
- Registration/login, secure sessions, workspaces and tenant authorization.
- Monitor CRUD, pause/resume, manual check.
- MongoDB persistence; Redis + BullMQ scheduling; separate worker process.
- Safe HTTP probes, bounded timeouts, check history.
- Failure/recovery thresholds and one active incident per monitor.
- Overview, monitor detail, incidents, basic uptime/latency analytics.
- Unit, integration, worker and security tests; Docker Compose; CI.

### V1 — operational product
- Email alerts and preferences.
- Socket.IO live monitor/incident updates.
- Asynchronous AI analysis through a provider adapter.
- Incident timeline and evidence display.
- Production deployment, backups, metrics and runbooks.

### V2 — future scope
Webhooks, Slack/Discord, public status pages, multi-region probes, anomaly detection, historical incident retrieval/RAG, service dependency maps and escalation policies. Do not build these before the core monitoring lifecycle is reliable.

## 3. Non-functional requirements
- Tenant isolation: every workspace resource is authorized server-side.
- Reliability: AI/email outages never stop monitoring or incident state transitions.
- Security: SSRF, DNS rebinding, redirects and private-network access are controlled.
- Idempotency: duplicate queue delivery cannot create duplicate logical checks/incidents/notifications.
- Recovery: workers recover schedules after restart.
- Observability: structured logs, request IDs, queue health and worker heartbeat.
- Data minimization: no response bodies or sensitive headers persisted by default.
- Maintainability: modular monolith; no microservices/Kubernetes initially.

## 4. Phased delivery

| Phase | Deliverables | Exit criteria |
|---|---|---|
| 0 Foundation | Repo structure, TypeScript, lint/format, env validation, health endpoints | Web/API/worker start; CI passes |
| 1 Identity | User model, password hashing, auth/session lifecycle | Auth tests pass; secrets never returned |
| 2 Tenancy | Workspaces, memberships, role checks | Cross-tenant access denied |
| 3 Monitors | Schema, validation, CRUD, pause/resume/manual check | Authorized user manages monitors |
| 4 Engine | Redis, BullMQ, scheduler, worker, HTTP probe, results | Scheduled checks persist |
| 5 Incidents | Failure/recovery state machine, deduplication, timeline | Threshold creates one incident; recovery resolves |
| 6 Dashboard | Overview, monitor history, incident UI and charts | UI reflects API data and all states |
| 7 Alerts/realtime | Durable notification jobs, email, Socket.IO | Retry safe; events tenant-scoped |
| 8 AI | Evidence builder, provider adapter, schema validation | AI failure does not affect monitoring |
| 9 Hardening | SSRF, rate limits, retention, load/failure tests | Security gates pass |
| 10 Release | Docker, CI/CD, deployment, backup and runbooks | Staging smoke tests and rollback documented |

Each phase must produce a working vertical slice: persistence + service + API/worker + tests + UI where relevant + docs.

## 5. Acceptance scenarios
- Public endpoint executes on configured schedule within defined tolerance.
- Loopback/private/link-local/multicast/reserved/metadata destinations are blocked.
- Actual socket destination is validated to mitigate DNS rebinding.
- Timeouts become typed failures.
- Repeated failures create exactly one active incident.
- Recovery requires configured consecutive successes.
- Paused/deleted monitors do not execute stale jobs.
- Worker restart reconciles schedules.
- User A cannot access User B's workspaces or related data.
- AI timeout/invalid output leaves incident intact.
- Logs and AI evidence exclude credentials, cookies, tokens and sensitive payloads.

## 6. Delivery strategy
Use short-lived feature branches and PRs. Keep main releasable and require CI. Deploy staging before production. Use additive/backward-compatible schema changes. Track work as issues tied to phases and acceptance criteria.

## 7. Definition of done
Requirements and failure cases documented; input validated; authorization enforced; business logic in services; relevant tests pass; logs contain no secrets; UI has loading/empty/error states; env/Docker/docs updated; diff reviewed; limitations reported.
