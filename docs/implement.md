# PulseCheck — Implementation Contract

This document governs contributors and coding agents. Treat README and the other docs in this folder as the product/architecture source of truth.

## 1. Before changing code
1. Read README and relevant docs.
2. Inspect actual repository tree, scripts, package manager and conventions.
3. Choose the smallest vertical slice.
4. Record assumptions and conflicts before changing architecture.
5. Define acceptance criteria and tests.
6. Never assume a file, dependency, env var or service exists without checking.

## 2. Engineering principles
- TypeScript strict mode; avoid any and isolate/explain exceptions.
- Small cohesive modules with explicit responsibilities.
- Controllers parse/validate, call a use case, and map the response.
- Domain behavior belongs in services/use cases, not controllers or React components.
- Persistence behind focused repositories/data modules.
- External systems (Mongo, Redis, email, LLM) behind adapters.
- Explicit async error handling; no swallowed errors or unbounded retries.
- Avoid premature abstractions and unrelated refactors.
- Share only stable contracts; never import server internals into browser code.

## 3. Backend boundaries

~~~text
server/src/
├── config/
├── infrastructure/          # Mongo, Redis, queue, email, LLM
├── modules/
│   ├── auth/
│   ├── users/
│   ├── workspaces/
│   ├── monitors/
│   ├── checks/
│   ├── incidents/
│   ├── analytics/
│   ├── notifications/
│   └── ai-analysis/
├── realtime/
├── workers/
├── middleware/
├── shared/
├── app.ts
└── main.ts
~~~

Modules may contain routes, schemas, use cases, repositories and types. Do not create empty layers just to match a diagram.

## 4. Frontend boundaries

~~~text
web/src/
├── app/
├── features/
│   ├── auth/
│   ├── workspaces/
│   ├── monitors/
│   ├── incidents/
│   ├── analytics/
│   └── notifications/
├── components/
├── lib/                     # API and socket clients
├── hooks/
├── styles/
└── types/
~~~

Feature components use typed hooks/services. Centralize API base URL, credentials and error mapping. Keep Socket.IO payloads typed and tenant-aware. Implement loading, empty, error, stale and permission states.

## 5. API and data rules
- Version endpoints under /api/v1.
- Validate body, params and query at runtime.
- Use stable error codes and correct HTTP status codes.
- Enforce workspace membership for every tenant-owned resource.
- Never trust client-supplied ownerId/userId.
- Add indexes for real query patterns and document rationale.
- Store UTC timestamps; use cursor pagination for high-volume check history.
- Never return password hashes, token hashes, secret headers or internal errors.
- Treat queue messages as stale/untrusted; reload authoritative records.

## 6. Monitoring rules
- Probe execution belongs only in worker processes.
- All outbound requests pass through one SSRF-hardened adapter.
- Bound connect/read/total timeout, response bytes and concurrency.
- Disable redirects unless every hop is revalidated.
- Never forward cookies or application credentials.
- Classify outcomes: success, http_error, timeout, dns_error, tls_error, connection_error, blocked_target, internal_error.
- Persist check result before non-critical side effects.
- Queue handlers must be idempotent under at-least-once delivery.
- Reconcile schedules from persisted monitor state after worker restart.
- Never create duplicate active incidents.

## 7. AI rules
AI is asynchronous and optional. Use only sanitized evidence; exclude auth headers, cookies, secrets, raw request bodies and unbounded response bodies. Validate output with strict Zod schema. Store provider/model/status/timestamps/evidence references. Label causes as hypotheses and include limitations. Invalid output cannot change incident state. Apply timeouts and bounded retries.

## 8. Security rules
Use Argon2id/bcrypt, rotating hashed refresh sessions, rate limits, secure CORS/headers/cookies, runtime secrets, SSRF protections, log redaction and service-level authorization. Add security tests for every new trust boundary. Never expose stack traces/provider bodies to clients.

## 9. Testing requirements
Every behavior change includes appropriate unit, integration, worker, authorization, SSRF or UI tests. Reproduce bugs before fixing. Tests must be deterministic, isolated and clean up jobs/data. Never use live production APIs or real secrets in automated tests.

## 10. Task workflow
1. Describe intended behavior and likely modules.
2. Implement smallest complete vertical slice.
3. Add/update tests.
4. Run formatter, lint, typecheck, targeted tests, full tests and build where available.
5. Inspect diff for secrets, debug code, dead code and unrelated changes.
6. Update docs and env examples.
7. Report exact commands and outcomes; never claim tests passed if not run.
8. List limitations and next task.

## 11. PR checklist
- [ ] Acceptance criteria met.
- [ ] No unrelated refactor.
- [ ] Tenant authorization checked.
- [ ] Input validation/error mapping present.
- [ ] Relevant tests added.
- [ ] Lint, typecheck, tests and build pass.
- [ ] No secrets/sensitive data in code or logs.
- [ ] Env examples/docs updated.
- [ ] Docker and CI remain functional.
- [ ] Compatibility and rollback considered.
