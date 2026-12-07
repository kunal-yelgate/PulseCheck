# PulseCheck — Loop Engineering & Testing Protocol

## 1. Purpose
Use a repeatable build-measure-learn loop for every feature. Do not generate large amounts of unverified code and declare the project complete.

~~~mermaid
flowchart TD
  A[Understand task and docs] --> B[Inspect code]
  B --> C[Define acceptance criteria]
  C --> D[Plan smallest vertical slice]
  D --> E[Implement]
  E --> F[Run targeted tests]
  F --> G{Pass?}
  G -- No --> H[Diagnose root cause]
  H --> E
  G -- Yes --> I[Lint, typecheck, full tests, build]
  I --> J{Regression-free?}
  J -- No --> H
  J -- Yes --> K[Review diff and update docs]
  K --> L[Commit or PR with evidence]
~~~

## 2. Mandatory loop

### Understand
Read relevant requirements; inspect code, scripts, package versions and tests. Identify behavior, failure cases, tenant boundary, security risks and dependencies. Record assumptions.

### Specify
Write user story/goal, acceptance criteria, failure and edge cases, authorization expectations, observability requirements and test plan.

### Plan
Select smallest vertical slice. Identify API/domain/persistence/worker/UI/infra changes and migration risks. Avoid unrelated refactoring.

### Implement
Implement domain behavior; validate trust boundaries; isolate side effects behind adapters; make async handlers idempotent; log without secrets; update docs.

### Verify
Run targeted tests first, then broader checks. Intended command contract (use actual repo scripts):

~~~bash
npm run test:unit
npm run test:integration
npm run lint
npm run typecheck
npm test
npm run build
~~~

If a script is absent, do not claim it ran. Add it or document the actual equivalent.

### Review
Inspect diff scope, tenant authorization, validation/SSRF, retries/idempotency, logs/secrets, UI states, performance/indexes and Docker/env impact.

### Deliver
Report what changed, design rationale, files/modules, exact test commands/results, limitations and next smallest task.

## 3. Test pyramid

| Layer | Purpose | Examples |
|---|---|---|
| Unit | Deterministic domain logic | thresholds, uptime, incident transitions |
| Integration | Real module boundaries | repositories, API+Mongo, queue+Redis |
| Contract | Schema correctness | REST and Socket.IO payloads |
| Security | Trust boundaries | SSRF, tenant isolation, auth abuse |
| E2E | User journeys | register -> workspace -> monitor -> incident -> resolve |
| Operational | Runtime/recovery | container health, worker restart, queue recovery |

## 4. Critical scenarios

### Authentication and tenancy
Valid/invalid registration and login; password hash never returned; expired/malformed/revoked refresh token rejected; user cannot access another workspace's resources; role permissions enforced; sensitive routes rate-limited.

### Monitor configuration and SSRF
Only HTTP/HTTPS; reject URL credentials, localhost, loopback, private IPv4/IPv6, link-local, multicast, reserved and metadata destinations. Reject mixed public/private DNS answers. Validate actual socket destination. Test redirects, DNS rebinding and alternate IP forms. Bound method, headers, timeout, interval and response size.

### Probe worker
Expected success; unexpected status; timeout; DNS/TLS/connection errors; latency measured; paused/deleted jobs no-op; duplicate delivery idempotent; worker restart resumes schedule; retries do not duplicate incidents.

### Incident lifecycle
Failure threshold creates one incident; subsequent failures update it; recovery threshold resolves once; insufficient recovery does not resolve; manual resolution authorized/audited; later failure creates a new incident; concurrent workers cannot create multiple active incidents.

### Analytics
Define uptime numerator/denominator and time boundaries. No samples returns unknown/empty, not 100%. Define latency aggregate behavior for empty samples/outliers. Workspace metrics are isolated.

### Notifications and AI
Notification jobs idempotent with bounded backoff. Provider failure does not block probes. AI evidence sanitized/bounded. Invalid schema, timeout, rate limit and empty response handled. AI cannot alter telemetry. UI labels hypotheses and limitations.

### Deployment
API/worker start with validated config; readiness fails on required dependency outage; liveness stays lightweight; SIGTERM drains consumers; backup restore tested; worker heartbeat and queue backlog observable; staging smoke test covers monitor-to-incident.

## 5. Test data
Use deterministic local fixture endpoints for healthy, 500, delayed, timeout, redirect, oversized response and recovery. Isolate test Mongo/Redis. Inject clocks for time-dependent rules and fake email/LLM adapters. Never rely on third-party API uptime or use production secrets/customer data.

## 6. Quality gates
PR blocked by failing typecheck/lint/tests/build, tenant or SSRF regression, committed secret, destructive unreviewed migration, non-idempotent queue handler, or undocumented config change.

Production release requires CI on exact image, staging smoke tests, compatible migration, known backup/rollback, healthy readiness and worker heartbeat.

## 7. Verification vocabulary
- Implemented: code exists.
- Unit-tested: focused unit tests pass.
- Integration-tested: module boundaries/dependencies tested.
- E2E-tested: full user journey tested.
- Staging-verified: deployed staging behavior checked.
- Production-verified: observed in production with evidence.

A feature is not production-ready merely because it compiles or works on one developer machine.
