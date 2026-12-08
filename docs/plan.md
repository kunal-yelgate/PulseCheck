# PulseCheck — Product and Engineering Roadmap

> **Purpose of this document:** Explain what PulseCheck is, how its parts work together, what we will build in each phase, why each phase exists, and how we decide that a phase is complete.
>
> **Audience:** The project owner, contributors, reviewers, and AI coding agents.
>
> **Document status:** Living implementation roadmap. Update the progress tracker only after checking the code and recording verification evidence.
>
> **Repository:** `kunal-yelgate/PulseCheck`  
> **Current architecture:** npm workspaces monorepo; Next.js web app; Express + TypeScript API; MongoDB + Mongoose.  
> **Product category:** API monitoring and incident management with optional AI-assisted investigation.

---

## 1. PulseCheck in plain language

PulseCheck is a platform that helps developers know whether their HTTP APIs and services are working.

A developer registers an endpoint, such as `https://api.example.com/health`, and configures how often it should be checked. PulseCheck periodically sends an HTTP request, measures the response time, records whether the request succeeded, and shows the result in a dashboard.

When an endpoint repeatedly fails, PulseCheck creates an incident. When the endpoint recovers according to the configured recovery policy, the incident is resolved. Developers can inspect the check history, understand when a failure started, and receive notifications.

AI is an additional investigation assistant. It can summarize monitoring evidence and suggest possible causes or next steps. It must not invent facts or be treated as the authority that decides whether a service is healthy.

### 1.1 The problem we are solving

Without a monitoring platform, a developer may discover an outage only after a customer reports it, a manual test is run, or an unrelated system fails. It can also be difficult to answer basic questions:

- Is the endpoint currently reachable?
- When did it start failing?
- Is it failing continuously or intermittently?
- How slow has it been?
- What response codes and errors were observed?
- Is the incident still active?
- What evidence can help investigate the failure?

PulseCheck aims to answer these questions from recorded monitoring data.

### 1.2 The main user journey

1. A developer opens PulseCheck and creates an account.
2. The developer creates or joins a workspace.
3. The developer adds a monitor by entering an HTTP/HTTPS URL and check settings.
4. PulseCheck validates and stores the monitor.
5. A background scheduler arranges recurring checks.
6. A worker sends the HTTP request and records the result.
7. The application updates monitor health and evaluates incident rules.
8. If failure conditions are met, an incident is opened and notifications may be sent.
9. The developer views monitor status, check history, incident details, and analytics.
10. The developer may request an AI-assisted summary based on the available evidence.

### 1.3 What PulseCheck is not

The first release is not intended to be a full observability suite. It will not initially provide distributed tracing, infrastructure metrics, log aggregation, browser real-user monitoring, multi-region probes, on-call rotations, or automatic remediation. Those features add substantial complexity and are not required to prove the core product.

---

## 2. Product scope and delivery strategy

We will build a reliable monitoring and incident-management product first, then add AI assistance. The monitoring system must remain useful when an AI provider, email provider, or other optional integration is unavailable.

### 2.1 MVP — must work end to end

- User registration and login.
- Workspace creation and membership/ownership rules.
- Create, view, edit, pause, resume, and delete a monitor.
- Configure URL, HTTP method, interval, timeout, and expected status codes.
- Safely execute scheduled HTTP checks in a background worker.
- Persist check outcomes and show recent history.
- Calculate monitor status from check results.
- Open, acknowledge, and resolve incidents using explicit rules.
- Show a dashboard with monitor and incident summaries.
- Enforce workspace-level authorization.
- Protect the monitoring worker against SSRF and unbounded requests.
- Automated tests for critical behavior.
- Deploy a usable web app, API, worker, and required data services.

### 2.2 Post-MVP capabilities

These are candidates, not commitments for the first release:

- Email notification preferences and delivery history.
- Real-time dashboard updates.
- Uptime and latency analytics over selectable time ranges.
- AI incident summaries and troubleshooting hypotheses.
- Multiple notification channels.
- Public status pages.
- Multi-region monitoring.
- Advanced alert policies, escalation, and team on-call schedules.
- Higher-volume retention and analytics infrastructure.

### 2.3 Non-functional requirements

The application should be:

- **Secure:** authenticate users, authorize every tenant-owned operation, protect secrets, and prevent SSRF.
- **Reliable:** background work must survive process restarts and retries without creating inconsistent incidents.
- **Observable:** log useful structured events and expose health/readiness checks.
- **Maintainable:** separate transport, business rules, persistence, and background execution.
- **Understandable:** use clear naming, small modules, documented API contracts, and phase-based implementation.
- **Cost-conscious:** begin with the smallest infrastructure that can support the MVP; scale after measuring real load.

---

## 3. Architecture and how the parts communicate

### 3.1 Current foundation

The repository currently uses an npm workspaces monorepo:

- `apps/web`: Next.js frontend.
- `apps/api`: Express + TypeScript API.
- Root workspace configuration and shared dependency management.
- MongoDB connection management through Mongoose.
- Zod-based API environment validation.
- Pino structured logging and HTTP request logging.
- API health, liveness, and readiness routes.

The frontend and API are separate applications even though they live in one repository. They can be run, built, and deployed independently.

### 3.2 Target architecture

```mermaid
flowchart TD
    Developer[Developer] --> Web[Next.js dashboard]
    Web -->|REST /api/v1| API[Express API]
    Web <-->|Live events, later| Realtime[Socket.IO gateway]
    API --> Auth[Authentication and authorization]
    API --> Modules[Monitor, incident, analytics modules]
    Modules --> Mongo[(MongoDB)]
    Modules --> Queue[Redis + BullMQ]
    Queue --> Worker[Monitoring worker]
    Worker --> Target[Configured external HTTP endpoints]
    Worker --> Results[Check result]
    Results --> Mongo
    Results --> IncidentRules[Incident evaluation]
    IncidentRules --> Mongo
    IncidentRules --> Queue
    Queue --> Email[Email delivery worker, later]
    Queue --> AI[AI analysis worker, later]
    AI --> Evidence[Recorded monitoring evidence]
    Evidence --> Mongo
    Realtime --> Web
```

**Important:** Redis/BullMQ, the monitoring worker, Socket.IO, email delivery, and AI analysis are target components. Do not describe them as implemented until their code and tests exist.

### 3.3 Responsibilities of each component

| Component | Responsibility | Should not do |
|---|---|---|
| Web app | Forms, dashboard, charts, user interactions | Connect directly to MongoDB or hold server secrets |
| API | Authentication, authorization, validation, business operations, API responses | Run recurring checks inside request handlers |
| MongoDB | Durable application data and check history | Replace queue scheduling |
| Redis + BullMQ | Queueing, recurring job coordination, retries | Become the permanent source of truth for business records |
| Monitoring worker | Execute bounded HTTP checks and save results | Trust arbitrary URLs or bypass monitor safety rules |
| Incident logic | Apply failure/recovery policy and update incident state | Depend on AI output to decide health |
| Notification integration | Deliver incident notifications asynchronously | Block check execution when email is unavailable |
| AI integration | Summarize evidence and suggest investigation steps | Invent evidence or change monitor/incident state autonomously |

### 3.4 Why a monorepo and modular monolith?

A monorepo keeps related applications and their changes together. npm workspaces allow each app to have its own package scripts and dependencies. This is useful when the web app, API, and worker need coordinated changes.

The API will start as a **modular monolith**: one backend application with clear business modules. We are not splitting every module into a microservice. Microservices would introduce network communication, distributed failure handling, deployment overhead, and data consistency problems before the product needs them.

The worker is a separate process because recurring network checks have a different execution pattern from short API requests. It can be deployed and scaled separately without turning the whole backend into microservices.

### 3.5 Planned backend module boundaries

As features are implemented, the API may be organized like this:

```text
apps/api/src/
├── config/                 # Environment and database configuration
├── middleware/             # Authentication, validation, errors, request logging
├── modules/
│   ├── auth/               # Registration, login, token/session handling
│   ├── users/              # User profile
│   ├── workspaces/         # Workspace and membership
│   ├── monitors/            # Monitor CRUD and lifecycle
│   ├── checks/              # Check history and result queries
│   ├── incidents/           # Incident lifecycle and policies
│   ├── analytics/           # Uptime and latency summaries
│   ├── notifications/       # Preferences and delivery records
│   └── ai-analysis/         # Evidence preparation and AI output
├── routes/                  # API route registration, if centralized
├── utils/                   # Cross-cutting utilities only
├── app.ts                   # Express app composition
└── server.ts                # Process startup and shutdown
```

A feature module should own its routes, controller, service, model, and validation schemas where appropriate. Do not create empty folders for every future feature. Add a module when its phase begins.

The eventual worker may live in `apps/worker`. Shared types or schemas may live in `packages/shared` only when there is genuine reuse between applications.

---

## 4. Development rules used in every phase

1. Read the existing implementation before changing it.
2. Understand the requirement and expected behavior before writing code.
3. Implement one small, reviewable capability at a time.
4. Keep HTTP request/response handling in controllers; keep business rules in services.
5. Validate untrusted input at the API boundary.
6. Keep database access out of frontend code.
7. Do not expose secrets to the browser or commit real environment files.
8. Use consistent error responses and structured logs.
9. Add tests for business rules and security boundaries as they are introduced.
10. Run relevant lint, type-check, build, and test commands before calling a task complete.
11. Update `docs/IMPLEMENT_LOGS.MD` with actual changes and verification results.
12. Update this roadmap's status only when there is evidence in the repository.

### Definition of done for a feature

A feature is complete only when:

- Its expected behavior is documented.
- Input validation and authorization are implemented where required.
- Success and failure paths are handled.
- Relevant automated tests pass.
- Type-check/build/lint commands relevant to the change pass.
- No secrets or sensitive data are exposed.
- The API/UI behavior is manually or automatically verified.
- Documentation and implementation log reflect what is actually shipped.

---

## 5. Phase-by-phase implementation roadmap

The status values below describe roadmap progress, not an assertion that all work in a phase is complete.

### Phase 0 — Product understanding and repository baseline

**Goal:** Make sure every contributor understands the product, its first-release boundaries, and the code that already exists.

**Why this phase matters:** Building features without a shared definition creates rework. We need to distinguish the current foundation from planned features before changing architecture.

**What we will do:**

1. Read `README.md`, `ARCHITECTURE.md`, `SETUP.md`, `ONBOARDING.md`, and the existing docs.
2. Inspect the root package, workspace packages, API source, and web app.
3. Run the current setup and record which commands succeed or fail.
4. Confirm the MVP user journey and list out-of-scope features.
5. Record current endpoints, environment variables, and data models.
6. Identify incomplete or contradictory documentation and update it when appropriate.
7. Establish a progress log format with implementation and verification evidence.

**Expected deliverables:**

- Agreed product scope and primary user journey.
- Accurate baseline of implemented versus planned functionality.
- Reproducible local development instructions.
- Known issues and next implementation task.

**Completion criteria:**

- A new contributor can explain what PulseCheck does.
- Current code and planned architecture are clearly distinguished.
- The existing web app and API startup status is recorded.
- No planned feature is incorrectly marked complete.

**Status:** In progress — repository documentation and foundation have been inspected; a full local verification run remains to be recorded.

---

### Phase 1 — Project foundation and engineering standards

**Goal:** Make the existing monorepo predictable to develop, run, debug, and extend.

**Why this phase matters:** Every future feature depends on stable configuration, startup, error handling, and package scripts.

**What we will do:**

1. Verify npm workspaces and package names.
2. Keep root scripts clear and add consistent scripts for development, build, lint, type-check, and tests as needed.
3. Verify TypeScript settings and strictness for the API and web app.
4. Verify environment loading and Zod validation. Fail fast with readable errors when required configuration is missing.
5. Keep `.env.example` synchronized with the actual configuration schema. Never put real credentials in it.
6. Verify MongoDB connection lifecycle: connect before accepting API traffic, handle connection errors, and close cleanly on shutdown.
7. Standardize structured logging with request IDs/correlation IDs where appropriate.
8. Add a centralized API error-handling strategy and a consistent error response format.
9. Verify CORS, Helmet, body-size limits, and JSON parsing.
10. Keep liveness and readiness separate: liveness checks the process; readiness checks required dependencies.
11. Add a basic automated test setup before business logic grows.

**Expected code areas:**

- `apps/api/src/config/env.ts`
- `apps/api/src/config/database.ts`
- `apps/api/src/app.ts`
- `apps/api/src/server.ts`
- `apps/api/src/middleware/`
- `apps/api/src/utils/logger.ts`
- Root and workspace `package.json` files.

**Expected deliverables:**

- Reliable API startup and graceful shutdown.
- Validated environment configuration.
- Standard logging and error handling.
- Working health, liveness, and readiness endpoints.
- Repeatable development and verification commands.

**Verification:**

- Start API with valid configuration.
- Start API with missing/invalid required configuration and confirm a clear failure.
- Test health, liveness, and readiness endpoints.
- Simulate database unavailability and verify readiness behavior.
- Run API type-check and build; run web lint and build.

**Completion criteria:** A contributor can install dependencies, configure the environment, run the applications, and diagnose startup failures using documented commands.

**Status:** Foundation exists in the repository; verify and close remaining gaps before moving on.

---

### Phase 2 — Database design and data models

**Goal:** Define how PulseCheck stores users, workspaces, monitors, check results, incidents, and later supporting records.

**Why this phase matters:** Poor data ownership and query design create security bugs and expensive migrations. We must design around the real user journey and expected queries.

**What we will do:**

1. Define the purpose and ownership of each entity.
2. Define relationships and required references.
3. Decide which records are tenant/workspace-owned.
4. Add Mongoose schemas with required fields, enums, defaults, and validation.
5. Add indexes based on actual read/write patterns.
6. Add uniqueness constraints where duplicate records would be invalid.
7. Decide how check history is queried and retained.
8. Avoid storing full external response bodies by default; store bounded, useful metadata.
9. Define timestamps and consistent state fields.
10. Add model tests for valid documents, invalid documents, indexes, and uniqueness behavior.

**Initial data entities:**

| Entity / collection | Main purpose | Important relationships |
|---|---|---|
| User | Account identity and authentication data | May belong to multiple workspaces |
| Workspace | Tenant boundary for a team or individual | Has members and monitors |
| WorkspaceMembership | User role inside a workspace | References User and Workspace |
| Monitor | Endpoint and check configuration | Belongs to a Workspace |
| MonitorCheck | One executed health-check result | Belongs to a Monitor |
| Incident | A period of detected monitor failure | Belongs to a Monitor and Workspace |
| NotificationPreference | How a user/workspace receives alerts | Belongs to a user or workspace, as defined by product rules |
| NotificationDelivery | A delivery attempt and its outcome | References an incident and recipient |
| AIAnalysis | AI summary and evidence references | References an incident and relevant check records |

**Important fields to consider:**

- Monitor: workspace ID, name, URL, method, expected status codes, interval, timeout, active/paused state, created/updated timestamps.
- MonitorCheck: monitor ID, checked-at time, success/failure, status code when available, latency, error category, bounded error message.
- Incident: monitor ID, workspace ID, state, opened-at, acknowledged-at, resolved-at, trigger reason, recovery evidence.
- WorkspaceMembership: workspace ID, user ID, role, membership status.

The exact schema must be finalized before coding. Do not add speculative fields without a use case.

**Indexes and query patterns to plan:**

- Workspace members by workspace and user.
- Monitors by workspace and status.
- Check history by monitor and checked-at descending.
- Incidents by workspace and state/opened-at.
- At most one active incident per monitor, enforced with a suitable partial unique index or an equivalent safe concurrency strategy.

**Data retention decision:**

Check results can grow quickly. The MVP must choose a retention window and implement a cleanup strategy before production usage. Do not promise unlimited history. Retention must not delete evidence still required by active incidents or product policy.

**Expected deliverables:**

- Documented entity relationship diagram.
- Mongoose models and indexes.
- Database connection verified against the models.
- Model-level automated tests.
- A written check-history retention decision.

**Completion criteria:** The application can create and query the core entities, invalid data is rejected, and workspace ownership is represented consistently.

**Status:** In progress according to the implementation log; model inspection and implementation checklist remain open.

---

### Phase 3 — Authentication, users, and workspace authorization

**Goal:** Ensure only authenticated users can access their own accounts and authorized workspace data.

**Why this phase matters:** A monitoring platform may contain private endpoints and request headers. Authentication without authorization is not enough: one workspace must never access another workspace's monitors or incidents.

**What we will do:**

1. Decide and document the initial authentication model (email/password for MVP unless the product requirements change).
2. Implement registration with input validation and duplicate-account handling.
3. Hash passwords using a suitable password-hashing algorithm; never store plaintext passwords.
4. Implement login and token/session issuance with secure secret configuration and expiration.
5. Implement authentication middleware that verifies credentials and attaches a trusted user identity to the request.
6. Implement logout/session invalidation according to the chosen token strategy.
7. Implement current-user/profile retrieval.
8. Implement workspace creation.
9. Create an initial owner membership when a workspace is created.
10. Implement workspace membership lookup and role checks.
11. Protect every workspace-owned route with server-side authorization.
12. Ensure workspace IDs supplied by the client are never treated as proof of access.
13. Add rate limits and safe error messages to authentication endpoints.
14. Add tests for invalid credentials, expired tokens, missing authentication, wrong roles, and cross-workspace access.

**Planned API areas (final paths/contracts will be recorded when implemented):**

- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `POST /api/v1/auth/logout` (if required by the session strategy)
- `GET /api/v1/auth/me`
- `POST /api/v1/workspaces`
- `GET /api/v1/workspaces`
- Workspace membership endpoints as needed.

**Expected deliverables:**

- Registration and login flow.
- Authenticated user context.
- Workspace and membership model integration.
- Role-based authorization middleware.
- Security and isolation tests.

**Completion criteria:**

- A user can register and log in.
- Protected routes reject unauthenticated requests.
- Users can access only workspaces they belong to.
- Tests prove that a user cannot read or modify another workspace's data.

---

### Phase 4 — Monitor management API

**Goal:** Allow an authorized user to create and manage the endpoints PulseCheck should monitor.

**Why this phase matters:** The monitor is the configuration that drives scheduled checks. It must be validated and stored safely before a worker can execute it.

**What we will do:**

1. Define the monitor creation and update request contracts.
2. Validate URL scheme, URL length, HTTP method, interval, timeout, expected status codes, and allowed headers.
3. Reject unsupported schemes and malformed URLs.
4. Define safe defaults for method, timeout, interval, and expected status codes.
5. Implement create, list, detail, update, pause, resume, and delete operations.
6. Scope every query by the authenticated workspace.
7. Define what happens to queued jobs when a monitor is paused, updated, or deleted.
8. Prevent unsafe custom headers and redact sensitive header values.
9. Add pagination and bounded filters for monitor listing.
10. Return stable, documented response shapes.
11. Add unit and API integration tests.

**Planned API area:**

- `POST /api/v1/monitors`
- `GET /api/v1/monitors`
- `GET /api/v1/monitors/:monitorId`
- `PATCH /api/v1/monitors/:monitorId`
- `POST /api/v1/monitors/:monitorId/pause`
- `POST /api/v1/monitors/:monitorId/resume`
- `DELETE /api/v1/monitors/:monitorId`

These are planned contracts, not current endpoints.

**Expected deliverables:**

- Monitor model and service integration.
- Validated CRUD and lifecycle endpoints.
- Workspace-scoped access.
- API tests for success, validation, missing resources, and forbidden access.

**Completion criteria:** A user can manage monitors through the API, and no monitor can be created or accessed outside the user's authorized workspace.

---

### Phase 5 — Monitoring engine and background worker

**Goal:** Execute scheduled HTTP checks reliably without blocking API requests.

**Why this phase matters:** A normal API request should finish quickly. Monitoring checks are recurring network operations and may time out, fail, or need retries. A separate worker isolates this work.

**What we will do:**

1. Add Redis configuration and local development instructions.
2. Add BullMQ and define queue names, job payloads, retry policy, backoff, and concurrency limits.
3. Create the worker application/process under `apps/worker` when this phase begins.
4. Define how monitor creation/update/pause/resume synchronizes recurring jobs.
5. Ensure scheduling is idempotent so repeated API calls do not create duplicate schedules.
6. Implement a safe HTTP check executor.
7. Measure request duration and capture status code, success/failure, timeout, and bounded error information.
8. Apply strict connection and total-request timeouts.
9. Limit response size and avoid storing response bodies unless a specific safe requirement exists.
10. Re-check DNS and destination IP safety to defend against SSRF and DNS rebinding.
11. Disable redirects initially or validate every redirect destination before following it.
12. Record check results in MongoDB.
13. Make worker retries safe and avoid duplicate result/incident side effects.
14. Add graceful worker shutdown and job recovery behavior.
15. Add structured logs with monitor ID, job ID, and correlation information.

**Monitoring execution flow:**

1. API stores a monitor.
2. Scheduling service creates or updates a recurring queue job.
3. BullMQ makes the job available to a worker.
4. Worker loads the current monitor configuration.
5. Worker validates the destination safety policy.
6. Worker performs the HTTP request with limits.
7. Worker stores a check result.
8. Incident evaluation is triggered using the persisted result.

**SSRF security is a release blocker:** Users can submit arbitrary URLs. The worker must block loopback, private, link-local, multicast, and cloud metadata addresses; validate DNS results; and protect redirects. A simple string check of the URL is not sufficient.

**Expected deliverables:**

- Redis/BullMQ integration.
- Worker process and safe check executor.
- Recurring scheduling and lifecycle synchronization.
- Persistent check history.
- Worker logs, retries, and shutdown handling.
- Security tests for unsafe URLs and redirect behavior.

**Completion criteria:**

- An active monitor runs on its configured schedule.
- Each execution creates one durable result.
- Pausing/deleting a monitor prevents future scheduled checks.
- Worker restarts do not permanently stop monitoring.
- Unsafe network destinations are blocked by tests.
- API requests remain responsive while checks run.

---

### Phase 6 — Incident detection and lifecycle

**Goal:** Convert repeated monitor failures into actionable incidents and resolve them when recovery is established.

**Why this phase matters:** A failed check is an observation. An incident represents an ongoing service problem. Treating every failed request as a new incident creates alert noise and confusing history.

**What we will do:**

1. Define monitor health states, such as operational, degraded, and down, with explicit rules.
2. Define failure thresholds (for example, a configured number of consecutive failures).
3. Define recovery thresholds (for example, a configured number of consecutive successful checks).
4. Store the reason and evidence that triggered a transition.
5. Create an incident when the failure threshold is reached.
6. Ensure only one active incident exists for a monitor.
7. Implement acknowledgement and resolution transitions.
8. Record timestamps and actor information for manual actions.
9. Make incident evaluation safe under concurrent worker jobs and retries.
10. Define what happens when a monitor is paused or deleted while an incident is active.
11. Add incident list/detail APIs with workspace authorization.
12. Test flapping endpoints, repeated failures, recovery, retries, and concurrency.

**Planned API area:**

- `GET /api/v1/incidents`
- `GET /api/v1/incidents/:incidentId`
- `POST /api/v1/incidents/:incidentId/acknowledge`
- `POST /api/v1/incidents/:incidentId/resolve` (manual resolution only if product policy permits)

**Expected deliverables:**

- Documented incident state machine.
- Incident service and persistence.
- Deduplication/concurrency protection.
- Incident APIs and automated lifecycle tests.

**Completion criteria:**

- Repeated failures open one incident.
- Additional failures update evidence rather than create duplicates.
- Recovery policy resolves the incident correctly.
- State transitions are auditable and safe under retries.

---

### Phase 7 — Frontend dashboard and product workflows

**Goal:** Give developers a clear interface to configure monitors and understand service health.

**Why this phase matters:** A working backend is not a usable product until users can complete the monitoring workflow and interpret the results.

**What we will do:**

1. Define the primary navigation and authenticated application layout.
2. Build registration/login screens and protected routes.
3. Build workspace selection/creation UI.
4. Build the monitor list with status, name, URL, last check, and response time.
5. Build the create/edit monitor form with client-side feedback and server-side validation errors.
6. Build monitor detail view with recent check history.
7. Build incident list and incident detail pages.
8. Build dashboard summary cards for monitor counts and active incidents.
9. Add loading, empty, error, and retry states to every data-driven page.
10. Ensure forms prevent accidental duplicate submissions.
11. Make layouts responsive and accessible.
12. Keep API calls in a consistent client/service layer; do not duplicate request logic across components.
13. Add UI tests for critical workflows where practical.

**Suggested route structure:**

- `/login`, `/register`
- `/dashboard`
- `/monitors`
- `/monitors/new`
- `/monitors/[monitorId]`
- `/incidents`
- `/incidents/[incidentId]`
- `/settings`

Final route names may change to match the existing app conventions.

**Expected deliverables:**

- Authenticated dashboard.
- Monitor management screens.
- Check history and incident views.
- Consistent loading/error/empty states.
- Responsive user experience.

**Completion criteria:** A developer can complete the main MVP journey through the UI without manually calling APIs.

---

### Phase 8 — Analytics and operational visibility

**Goal:** Turn stored check results into useful uptime and performance information.

**Why this phase matters:** Raw check history is useful for debugging, but developers also need trends and summaries over time.

**What we will do:**

1. Define the meaning of uptime and the time window used for each calculation.
2. Define how scheduled checks that were never executed are represented.
3. Calculate uptime from persisted check results using a documented formula.
4. Calculate average, minimum, maximum, and percentile latency where data volume supports it.
5. Calculate failure counts and failure rate.
6. Add time-range filters and pagination/aggregation limits.
7. Design MongoDB aggregation queries and indexes around actual dashboard queries.
8. Avoid loading all check history into application memory.
9. Add retention/archival policy and explain how it affects historical analytics.
10. Test calculations against known sample datasets and edge cases.

**Planned API area:**

- `GET /api/v1/analytics/overview`
- `GET /api/v1/analytics/monitors/:monitorId`
- `GET /api/v1/monitors/:monitorId/checks`

Exact response fields and formulas must be documented before the UI depends on them.

**Expected deliverables:**

- Documented analytics definitions.
- Efficient aggregation/query services.
- Dashboard charts and time-range filters.
- Calculation tests.

**Completion criteria:** Analytics match documented formulas, handle empty/incomplete windows correctly, and do not require unbounded data reads.

---

### Phase 9 — Notifications and real-time updates

**Goal:** Inform users about incidents without requiring them to keep the dashboard open.

**Why this phase matters:** Monitoring is most useful when important failures reach the right people promptly. Notification delivery must not block check execution or incident state changes.

**What we will do:**

1. Define notification events (incident opened, acknowledged, resolved).
2. Define recipient and workspace preference rules.
3. Store notification preferences and delivery attempts.
4. Add an asynchronous notification queue/job.
5. Integrate an email provider using server-side credentials.
6. Implement retry/backoff and record permanent delivery failures.
7. Prevent duplicate notifications for the same event where possible.
8. Redact sensitive endpoint headers and credentials from email content.
9. Add Socket.IO or another real-time mechanism only after REST workflows are stable.
10. Authenticate real-time connections and authorize workspace subscriptions.
11. Reconcile live events with persisted API state; the browser must be able to recover after disconnecting.
12. Test provider failure, retry behavior, duplicate events, and unauthorized subscriptions.

**Expected deliverables:**

- Notification preferences.
- Asynchronous email delivery and delivery history.
- Real-time incident/monitor updates if included in the MVP release.
- Tests proving notification failure does not break monitoring.

**Completion criteria:** Incidents are persisted independently of notification delivery, retries are controlled, and users receive only events they are authorized to see.

---

### Phase 10 — AI-assisted incident investigation

**Goal:** Use AI to help developers interpret monitoring evidence and decide what to investigate next.

**Why this phase matters:** AI can reduce the time required to understand an incident, but only when it is grounded in reliable evidence. It must remain outside the critical monitoring path.

**What we will do:**

1. Define the exact AI use cases: summarize the incident, identify patterns in check history, and suggest investigation steps.
2. Define the evidence bundle available to the model: incident metadata, relevant check results, status codes, latency trends, timestamps, and sanitized error information.
3. Exclude passwords, tokens, cookies, authorization headers, and unrelated workspace data.
4. Create a dedicated AI service/provider adapter so business logic does not depend on one vendor's SDK.
5. Use explicit prompts that require the model to distinguish observed facts from hypotheses.
6. Require structured output with fields such as summary, observed evidence, possible causes, confidence/uncertainty, and suggested next steps.
7. Validate model output with a schema before storing or displaying it.
8. Store the evidence references and model/provider metadata needed for traceability, while applying privacy and retention rules.
9. Run AI work asynchronously through a queue.
10. Handle provider timeouts, rate limits, malformed responses, and unavailable providers.
11. Make repeated analysis requests idempotent or explicitly versioned.
12. Display a clear notice that AI output is advisory and may be wrong.
13. Add evaluation cases to measure factual grounding, unsupported claims, and usefulness.
14. Ensure monitor checks and incident transitions continue when AI is unavailable.

**AI must not:**

- Decide whether an endpoint is healthy.
- Open or resolve incidents autonomously.
- Claim a root cause without supporting evidence.
- Receive secrets or unrestricted response bodies.
- Block the monitoring worker while waiting for a model response.

**Expected deliverables:**

- Evidence preparation and sanitization service.
- Provider adapter and prompt/version management.
- Structured output validation.
- Asynchronous AI analysis job.
- UI for incident summaries and suggested next steps.
- Evaluation dataset and documented limitations.

**Completion criteria:** AI responses are tied to recorded evidence, malformed/unavailable model responses fail safely, sensitive data is excluded, and monitoring works without AI.

---

### Phase 11 — Testing, security hardening, and reliability

**Goal:** Verify that the complete system behaves correctly under normal, failure, concurrent, and hostile conditions.

**Why this phase matters:** A monitoring product must be trustworthy. A dashboard that looks correct is not enough if a user can access another workspace's data or a crafted URL can reach internal infrastructure.

**What we will do:**

1. Unit-test services and pure business rules.
2. Integration-test MongoDB models, indexes, and persistence behavior.
3. API-test validation, authentication, authorization, and error responses.
4. Worker-test timeouts, DNS failures, redirects, retries, and duplicate jobs.
5. Incident-test thresholds, deduplication, recovery, and concurrent execution.
6. Test cross-workspace isolation for every tenant-owned resource.
7. Test SSRF protections against loopback, private, link-local, metadata, IPv6, DNS rebinding, and redirect cases.
8. Test request size limits, rate limits, and secret redaction.
9. Test AI prompt evidence boundaries and structured-output validation.
10. Test email/AI provider outages and queue recovery.
11. Add end-to-end tests for registration → workspace → monitor → check → incident → dashboard.
12. Run dependency/security audits and review production configuration.
13. Define backup and restore procedures for persistent data.
14. Conduct a manual release checklist.

**Expected deliverables:**

- Unit, integration, API, worker, and end-to-end test suites.
- Security test evidence.
- Reproducible test commands.
- Release checklist and known limitations.

**Completion criteria:** Critical user journeys pass; tenant isolation and SSRF tests pass; provider outages do not stop core monitoring; and known risks are documented.

---

### Phase 12 — Deployment, monitoring, and production readiness

**Goal:** Run PulseCheck outside a developer's laptop with secure configuration and operational visibility.

**Why this phase matters:** Local success does not prove production reliability. The API, web app, worker, database, and queue have different runtime requirements.

**What we will do:**

1. Choose hosting for web, API, and worker based on cost, runtime support, and operational needs.
2. Provision production MongoDB and Redis with access controls.
3. Configure secrets through the hosting provider's secret manager/environment settings.
4. Configure production CORS origins, allowed hosts, and HTTPS.
5. Deploy web, API, and worker as independently managed processes.
6. Add health and readiness probes to deployment configuration.
7. Configure structured log collection and error reporting.
8. Monitor worker queue depth, failed jobs, job duration, API latency, database connectivity, and resource usage.
9. Configure database backups and test restore procedures.
10. Add safe database migration/index rollout procedures.
11. Configure retention and cleanup jobs.
12. Add CI checks for lint, type-check, tests, and builds.
13. Document deployment, rollback, and incident response steps.
14. Run a production smoke test using a controlled endpoint.

**Expected deliverables:**

- Deployed web application, API, and worker.
- Production data services and secret configuration.
- CI pipeline and operational health checks.
- Backup/restore and rollback documentation.
- Production smoke-test evidence.

**Completion criteria:** A user can complete the core workflow against the deployed environment; services recover from expected restarts; logs and health checks make failures diagnosable; and no secrets are committed.

---

### Phase 13 — Measured scaling and future capabilities

**Goal:** Improve capacity and resilience based on measured bottlenecks, not assumptions.

**Why this phase matters:** “Scalable” does not mean adding every infrastructure technology at the beginning. It means having clear boundaries and making changes when evidence shows they are needed.

**What we will measure:**

- Active monitor count and checks per minute.
- Queue wait time, job duration, retries, and failed jobs.
- API request rate and latency.
- MongoDB query latency, index usage, storage growth, and connection pressure.
- Check-history retention volume and analytics query cost.
- Notification and AI provider latency/cost.
- Worker CPU, memory, and network utilization.

**Possible improvements, only when justified:**

- Increase worker concurrency or run more worker replicas.
- Partition queues by workload or priority.
- Introduce dedicated analytics/time-series storage if MongoDB query patterns require it.
- Add caching for measured repeated reads.
- Add regional probe workers if geographic coverage is a real requirement.
- Separate services only when independent scaling, ownership, or reliability boundaries justify the operational cost.
- Add rate plans, quotas, and tenant-level usage controls if the product becomes multi-tenant at meaningful scale.

**Completion criteria:** Every scaling change is supported by measurements, has a clear expected benefit, and includes a way to verify that benefit.

---

## 6. Proposed API surface by product area

This is a planning map, not a statement that these endpoints already exist. The current API exposes health endpoints; feature routes will be added phase by phase.

| Area | Planned operations |
|---|---|
| Health | Process liveness and dependency readiness |
| Auth | Register, login, logout/session, current user |
| Workspaces | Create/list workspace, members, roles |
| Monitors | Create/list/detail/update/pause/resume/delete |
| Checks | List check history and inspect a result |
| Incidents | List/detail/acknowledge/resolve |
| Analytics | Overview, monitor uptime, latency and failure summaries |
| Notifications | Preferences and delivery history |
| AI analysis | Request analysis and retrieve analysis result |

All protected endpoints must authenticate the caller and authorize access to the requested workspace/resource. Final request and response schemas should be recorded when each endpoint is implemented.

---

## 7. Core data flow examples

### 7.1 Creating a monitor

1. Browser submits the monitor form to the API.
2. API authenticates the user.
3. API verifies workspace membership and role.
4. Validation checks the URL and monitor settings.
5. Monitor service stores the monitor in MongoDB.
6. Scheduling service registers the recurring job.
7. API returns the created monitor.
8. Dashboard refreshes its monitor list.

### 7.2 Executing a health check

1. Queue makes a scheduled job available.
2. Worker loads the monitor and verifies it is still active.
3. Worker applies destination safety checks.
4. Worker performs a bounded HTTP request.
5. Worker records the result and latency.
6. Incident service evaluates the result.
7. Dashboard reads updated status; real-time events may be added later.

### 7.3 Opening and resolving an incident

1. A monitor reaches the configured failure threshold.
2. Incident service checks for an existing active incident.
3. If none exists, it creates one; otherwise it updates evidence.
4. Notification work is queued independently.
5. Successful checks accumulate according to the recovery policy.
6. Once the recovery threshold is reached, the incident is resolved.
7. Resolution is persisted before notification delivery is attempted.

### 7.4 AI investigation

1. User requests an analysis or an incident triggers an allowed analysis policy.
2. AI job gathers only relevant, sanitized monitoring evidence.
3. Provider adapter sends a structured request to the configured model.
4. Output schema validation rejects malformed output.
5. Analysis and evidence references are stored.
6. UI labels the result as AI-generated guidance, not a confirmed diagnosis.

---

## 8. Security and reliability checklist

These rules apply across phases and are release blockers where relevant.

### Identity and tenant isolation

- [ ] Passwords are hashed; plaintext passwords are never stored.
- [ ] Authentication secrets are stored outside source control.
- [ ] Every protected endpoint verifies identity.
- [ ] Every tenant-owned query is scoped to an authorized workspace.
- [ ] Cross-workspace read and write attempts are tested.
- [ ] Roles are checked server-side.

### Safe outbound monitoring

- [ ] Only HTTP and HTTPS schemes are accepted.
- [ ] Loopback, private, link-local, multicast, and metadata destinations are blocked.
- [ ] DNS results are validated at execution time.
- [ ] Redirect destinations are validated or redirects are disabled.
- [ ] Connection and total-request timeouts are enforced.
- [ ] Response sizes are bounded.
- [ ] Sensitive headers are not logged or sent to AI.
- [ ] User-controlled headers cannot bypass transport/security rules.

### Background processing

- [ ] Scheduling is idempotent.
- [ ] Retries have bounded attempts and backoff.
- [ ] Duplicate jobs cannot create duplicate incidents.
- [ ] Worker shutdown and restart behavior is defined.
- [ ] Queue failure is observable.
- [ ] AI/email failures do not stop monitoring.

### AI and privacy

- [ ] Evidence is minimized and sanitized.
- [ ] AI output is schema-validated.
- [ ] Facts and hypotheses are distinguished.
- [ ] AI cannot change monitor health or incident state.
- [ ] Provider failure is handled safely.
- [ ] Retention and access rules cover stored AI analyses.

---

## 9. How we will track progress

Use these status labels consistently:

- **NOT STARTED** — no implementation work has begun.
- **IN PROGRESS** — implementation is underway; acceptance criteria are not all met.
- **BLOCKED** — work cannot continue until a dependency or decision is resolved.
- **COMPLETED** — acceptance criteria are met and verification evidence is recorded.

### Phase tracker

| Phase | Name | Status |
|---|---|---|
| 0 | Product understanding and repository baseline | IN PROGRESS |
| 1 | Project foundation and engineering standards | IN PROGRESS |
| 2 | Database design and data models | IN PROGRESS |
| 3 | Authentication, users, and workspace authorization | NOT STARTED |
| 4 | Monitor management API | NOT STARTED |
| 5 | Monitoring engine and background worker | NOT STARTED |
| 6 | Incident detection and lifecycle | NOT STARTED |
| 7 | Frontend dashboard and product workflows | NOT STARTED |
| 8 | Analytics and operational visibility | NOT STARTED |
| 9 | Notifications and real-time updates | NOT STARTED |
| 10 | AI-assisted incident investigation | NOT STARTED |
| 11 | Testing, security hardening, and reliability | NOT STARTED |
| 12 | Deployment and production readiness | NOT STARTED |
| 13 | Measured scaling and future capabilities | NOT STARTED |

**Tracker note:** The repository README confirms the monorepo, web scaffold, API foundation, environment validation, logging, and MongoDB connection management exist. The implementation log still has pending verification and database-model tasks. Therefore, foundation phases remain in progress until their completion criteria are verified. Update this table when evidence changes.

### Implementation log format

For every completed task, add an entry to `docs/IMPLEMENT_LOGS.MD`:

```md
## YYYY-MM-DD — Phase N: Short task name

**Goal:** What behavior was being implemented?

**Changes:**
- Files/modules created or updated.
- Important design decisions and reasons.

**Verification:**
- Commands/tests executed.
- Results (pass/fail).
- Manual checks performed.

**Known limitations:**
- Remaining issues or intentionally deferred work.

**Next task:**
- The single next implementation task.
```

Do not write “completed” when only files have been created. Record the test or runtime evidence.

---

## 10. Recommended immediate next steps

Do not start AI integration or advanced analytics now. The core product does not yet have a complete monitor-to-incident workflow.

Work in this order:

1. Finish Phase 0 baseline verification: install, run API and web, and record the actual results.
2. Finish Phase 1 foundation gaps: scripts, error handling, startup/shutdown, health/readiness, and tests.
3. Complete Phase 2 database modeling: inspect existing models first, then define and test User, Workspace, WorkspaceMembership, Monitor, MonitorCheck, and Incident.
4. Implement Phase 3 authentication and workspace authorization.
5. Implement Phase 4 monitor CRUD.
6. Build Phase 5 worker and safe scheduled checks.
7. Build Phase 6 incident lifecycle.
8. Connect the frontend workflows and then add analytics, notifications, and AI.

**The next coding task should be the remaining database-model inspection and design—not adding another infrastructure service.** Redis/BullMQ becomes necessary when the monitoring worker phase begins.

---

## 11. How to use this roadmap with an AI coding agent

Before asking an AI agent to implement a task, provide this document and ask it to:

1. Identify the current phase and the exact task being implemented.
2. Read the relevant existing source files before proposing changes.
3. Explain the behavior and architecture in beginner-friendly language.
4. List the files it intends to create or modify and why.
5. Implement only the agreed task; do not silently start future phases.
6. Explain important code paths and data flow after implementation.
7. Run the relevant tests, type-check, lint, and build commands.
8. Report failures honestly; never claim a test passed if it was not run.
9. Update `docs/IMPLEMENT_LOGS.MD` with evidence.
10. Recommend the next smallest task from this roadmap.

An AI agent must not treat planned architecture as proof that a feature exists. It must inspect the repository and preserve existing working code.

---

## 12. Related documentation

- `README.md` — project overview, setup, current endpoints, and quick start.
- `ARCHITECTURE.md` — architecture diagrams, boundaries, trade-offs, and security design.
- `SETUP.md` — local environment setup.
- `ONBOARDING.md` — contributor onboarding.
- `docs/DEVELOPMENT_GUIDE.md` — engineering decisions and development conventions.
- `docs/IMPLEMENT_LOGS.MD` — dated implementation and verification history.
- `docs/REQUIREMENTS.md` — detailed functional requirements (to be maintained as requirements are finalized).
- `docs/plan.md` — this end-to-end roadmap and phase acceptance criteria.

---

## 13. Final engineering principle

Build a dependable monitoring product before building an impressive AI demo.

The order matters:

**Configure a monitor → execute a safe check → store trustworthy evidence → detect an incident → recover correctly → show useful history → notify the right people → add AI assistance.**

If the monitoring data is unreliable, AI will only produce confident explanations of unreliable data. PulseCheck's foundation is therefore correct scheduling, safe network execution, durable check history, accurate incident state, tenant isolation, and observable operations.

This roadmap should evolve with the code. When a technical decision changes, update the relevant architecture and implementation documents, explain why the decision changed, and keep the phase tracker honest.
