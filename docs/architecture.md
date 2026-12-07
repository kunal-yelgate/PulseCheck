# PulseCheck — Architecture

## 1. Architecture decision
Use a modular monolith with separate runtime processes:
- React + TypeScript web client.
- Express + TypeScript REST API.
- Monitoring worker consuming BullMQ jobs.
- Notification and AI consumers may initially run as separate worker roles from the same server package.
- MongoDB for durable application data; Redis for queue coordination.

API and worker share domain modules but run independently. This prevents slow probes and LLM calls from blocking requests. Do not introduce microservices or Kubernetes for the first release.

## 2. System diagram

~~~mermaid
flowchart LR
  User[Developer] --> Web[React Web Client]
  Web -->|HTTPS REST| API[Express API]
  Web <-->|Socket.IO| API
  API --> Mongo[(MongoDB)]
  API --> Redis[(Redis / BullMQ)]
  Redis --> Worker[Monitoring Worker]
  Worker -->|Validated outbound HTTP| Target[Public API]
  Worker --> Mongo
  Worker --> Incident[Incident Domain]
  Incident --> NotifyQ[Notification Queue]
  Incident --> AIQ[AI Queue]
  NotifyQ --> Notify[Notification Worker]
  Notify --> Email[Email Provider]
  AIQ --> AI[AI Analysis Worker]
  AI --> LLM[LLM Provider]
  AI --> Mongo
~~~

## 3. Responsibilities

### Web client
Authentication, workspace selection, monitor management, overview metrics, history, incident timeline, AI analysis presentation and realtime subscriptions. REST remains the source of truth.

### API
Versioned REST under /api/v1; authentication, authorization, validation, rate limits, workspace/monitor/incident/analytics use cases, queue producer and realtime gateway. No probe execution or synchronous LLM calls in request handlers.

### Monitoring worker
Consumes scheduled/manual jobs; reloads authoritative monitor state; validates target safety immediately before network access; executes bounded HTTP request; persists immutable result; evaluates monitor/incident state; enqueues notifications/AI. Stale jobs for paused/deleted monitors are no-ops.

### Notification worker
Sends email/webhooks with bounded retries, idempotency keys and delivery status. Notification failure never blocks monitoring.

### AI worker
Builds minimal sanitized evidence, calls an LLM through an adapter, validates strict structured output, and stores provider/model/status/evidence references. Output is hypotheses, never telemetry.

## 4. Data model

All tenant-owned records include workspaceId or are reachable only through a workspace-scoped parent.

| Collection | Important fields | Indexes/invariants |
|---|---|---|
| users | email, passwordHash, profile | unique normalized email |
| workspaces | name, ownerId | ownerId |
| workspaceMembers | workspaceId, userId, role | unique workspaceId + userId |
| monitors | workspaceId, url, method, interval, timeout, expected codes, thresholds, enabled, currentStatus | workspaceId + enabled |
| healthCheckResults | workspaceId, monitorId, outcome, statusCode, responseTimeMs, errorType, checkedAt | monitorId + checkedAt descending; retention |
| incidents | workspaceId, monitorId, status, startedAt, resolvedAt | at most one active incident per monitor |
| incidentEvents | workspaceId, incidentId, type, actor, metadata, occurredAt | incidentId + occurredAt |
| aiAnalyses | workspaceId, incidentId, status, provider, model, result, evidenceRefs | incidentId + createdAt |
| notifications | workspaceId, userId, incidentId, channel, status, idempotencyKey | unique idempotencyKey |
| refreshSessions | userId, tokenHash, expiresAt, revokedAt | expiry TTL; never raw token |

Enforce the active-incident invariant with a database-supported strategy such as a partial unique index for unresolved incidents, and handle duplicate-key races. In-memory checks are insufficient. Define check retention/aggregation before production; raw checks grow continuously.

## 5. State machines

Monitor: pending, healthy, degraded (optional), unhealthy, paused, disabled.

Incident: open -> acknowledged -> resolved. Every transition writes an incident event. Transitions are idempotent and record actor/source. A failure after resolution creates a new incident.

## 6. Monitoring job lifecycle
1. API persists monitor and schedules stable BullMQ job.
2. Worker receives job and reloads monitor state.
3. Worker validates destination safety at execution time.
4. Worker performs bounded request and classifies outcome.
5. Worker persists check result.
6. Monitor and incident rules evaluate result.
7. Durable notification/AI jobs are enqueued.
8. Socket event is emitted as best-effort UX update; clients can refetch REST.

Queue delivery is at-least-once, not exactly-once. Handlers must be idempotent. For stronger DB-to-queue delivery guarantees, introduce a transactional outbox.

## 7. SSRF and outbound request security
User-controlled URLs are a critical trust boundary:
- Allow only HTTP/HTTPS; reject URL credentials.
- Resolve DNS and reject loopback, private, link-local, multicast, unspecified, reserved and metadata IPs for IPv4 and IPv6.
- Validate the IP actually used by the socket to mitigate DNS rebinding.
- Disable redirects initially. If enabled later, validate every redirect destination and cap hops.
- Never inherit application cookies, proxy credentials, internal headers or secrets.
- Restrict methods, request body size, response bytes, concurrency and total execution time.
- Apply infrastructure egress rules blocking internal networks and cloud metadata.
- Do not store response bodies by default; redact any optional snippets.
- Revalidate on create/update and at probe execution.

URL parser validation alone is not SSRF protection. Test DNS rebinding, IPv6, mixed DNS answers, redirects and alternate IP encodings.

## 8. Authentication and authorization
Use Argon2id or bcrypt. Prefer short-lived access tokens and rotating hashed refresh sessions; browser refresh tokens belong in secure HttpOnly SameSite cookies. Validate signature, issuer, audience and expiry. Enforce workspace membership at service/data access boundaries. Initial roles: owner, admin, member, viewer, with explicit permissions. Never trust client-supplied workspaceId/userId without membership checks.

## 9. API conventions
- Prefix /api/v1; JSON envelope { success, data, error, meta }.
- Zod validation for body, params and query.
- Central error mapping and stable error codes.
- Cursor pagination for high-volume checks/incidents.
- UTC ISO 8601 timestamps.
- OpenAPI as API contract.
- Liveness and readiness endpoints; no secrets/internal diagnostics exposed.

## 10. Failure behavior

| Failure | Required behavior |
|---|---|
| Redis unavailable | readiness degraded; do not claim job scheduled; reconcile later |
| Worker crash | queue retries; startup scheduler reconciles enabled monitors |
| Mongo unavailable | fail readiness; do not ack unpersisted work |
| Target timeout | persist typed failure and evaluate threshold |
| Email unavailable | retry independently |
| LLM unavailable | analysis failed/retryable; incident remains active |
| Socket disconnect | client reconnects and refetches |
| Duplicate job | idempotent result/incident/notification |

## 11. Observability
Structured JSON logs with requestId/jobId/monitorId/workspaceId, duration and outcome; never secrets. Track probe outcomes/latency, queue backlog/failures, worker heartbeat, incident transitions, notification delivery and AI latency. Alert on worker silence, queue backlog and dependency readiness.
