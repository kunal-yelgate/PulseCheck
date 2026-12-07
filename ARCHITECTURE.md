# PulseCheck Architecture

This document describes the current repository architecture and the intended target architecture. Sections explicitly marked **Planned** describe design direction, not shipped functionality.

## 1. Architectural goals

PulseCheck is intended to provide dependable HTTP endpoint monitoring and incident investigation. Its architecture should support:

- Predictable scheduled checks with bounded timeouts.
- Durable check history and incident state.
- Isolation between interactive API requests and background monitoring work.
- Workspace-level data isolation and authorization.
- Observability for the platform itself.
- Independent deployment and scaling of the web app, API, and worker.
- Graceful degradation when email or AI providers are unavailable.

## 2. High-level architecture

### Current repository foundation

```mermaid
flowchart LR
    Browser[Browser] --> Web[Next.js application]
    Web -->|HTTP| API[Express API]
    API --> Middleware[Security, CORS, body parsing, request logging]
    API --> Config[Zod environment configuration]
    API --> Logger[Pino logger]
    API --> Mongoose[Mongoose connection]
    Mongoose --> Mongo[(MongoDB)]
```

The current repository contains the web and API workspaces. The API foundation includes Express middleware, health routes, environment validation, Pino logging, and Mongoose connection management.

### Target product architecture

```mermaid
flowchart TD
    User[Developer] --> Web[Next.js dashboard]
    Web -->|REST API| API[Express API]
    Web <-->|Real-time events| Socket[Socket.IO gateway]
    API --> Auth[Authentication and workspace authorization]
    API --> MonitorService[Monitor application services]
    MonitorService --> DB[(MongoDB)]
    MonitorService --> Queue[Redis + BullMQ]
    Queue --> Worker[Monitoring worker]
    Worker --> Target[Configured external HTTP endpoints]
    Worker --> Results[Check results]
    Results --> DB
    Results --> Incident[Incident detection and lifecycle]
    Incident --> DB
    Incident --> Notify[Notification jobs]
    Notify --> Email[Email provider]
    Incident --> AnalysisQueue[AI analysis job]
    AnalysisQueue --> AI[LLM provider]
    Incident --> Socket
    AI --> DB
    AI --> Socket
```

Redis, BullMQ, the worker, Socket.IO, notification delivery, and AI integration are target components and are not yet implemented in the current repository.

## 3. Repository and deployment model

PulseCheck uses an **npm workspaces monorepo**. The source for related applications is kept in one Git repository, while each application has its own package and runtime entry point.

| Workspace / package | Responsibility | Current status |
|---|---|---|
| `apps/web` | Next.js user interface | Scaffold exists |
| `apps/api` | Express REST API and application logic | Foundation exists |
| `apps/worker` | Background monitor execution | Planned; directory not yet present |
| `packages/shared` | Shared API contracts, types, and schemas | Planned; directory not yet present |

A monorepo is a repository organization choice; it does not require all applications to run in one process. The web app, API, and eventual worker can be deployed separately.

## 4. Backend responsibilities

The API is being built as a **modular monolith**: one deployable backend organized into cohesive business modules rather than many independently deployed microservices.

As functionality is added, modules are expected to have clear responsibilities:

| Module | Responsibility |
|---|---|
| Auth | Registration, login, token/session validation |
| Users | User profile and account operations |
| Workspaces | Workspace membership and authorization |
| Monitors | Monitor configuration and lifecycle |
| Checks | Check-result querying and history |
| Incidents | Incident creation, acknowledgement, recovery and resolution |
| Analytics | Uptime, latency, and failure summaries |
| Notifications | Notification preferences and delivery records |
| AI analysis | Evidence preparation, model invocation, output validation |

These are planned logical modules. Their route, controller, service, model, and validator files should be added as each capability is implemented.

## 5. Current API request lifecycle

The current Express application is configured with:

1. Helmet for security-related HTTP headers.
2. CORS using the configured frontend origin.
3. JSON request parsing with a 1 MB body limit.
4. URL-encoded request parsing.
5. Pino HTTP request logging.
6. Health endpoints.

The API server entry point loads validated configuration, establishes the MongoDB connection, starts the HTTP listener, and handles shutdown signals. Database connection logic is centralized in `apps/api/src/config/database.ts`.

## 6. Planned monitoring lifecycle

1. A user creates a monitor with a URL, method, expected status codes, check interval, timeout, and optional request headers.
2. The API validates the monitor configuration and enforces SSRF protections.
3. The monitor configuration is stored in MongoDB.
4. A scheduled job is created or updated in BullMQ.
5. A worker executes the HTTP request with strict timeout and response-size limits.
6. The worker records status, response time, and error details.
7. Failure thresholds trigger an incident; recovery rules resolve it.
8. Notification and AI analysis work is enqueued independently.
9. The dashboard receives updated status and incident events.

### Why use a worker?

Scheduled HTTP checks are external network operations. They may be slow, time out, or need retries. Running them inside an ordinary API request handler would couple monitoring reliability to interactive traffic. A worker isolates that work and can be scaled independently.

## 7. Data ownership (planned)

MongoDB is the intended persistent store. The following collections are anticipated; exact schemas and indexes must be documented when implemented.

| Collection | Purpose |
|---|---|
| Users | Account identity and password hash or external identity |
| Workspaces | Tenant/workspace ownership |
| Workspace members | Membership and role assignments |
| Monitors | Endpoint configuration and scheduling state |
| Check results | Individual health-check outcomes |
| Incidents | Failure and recovery lifecycle |
| AI analyses | Evidence references and generated analysis |
| Notification records | Delivery status and notification history |

Every tenant-owned record should carry an ownership reference that can be checked against the authenticated user's workspace membership. Do not rely on a client-provided workspace ID as authorization.

## 8. Reliability and consistency rules

- **Incident uniqueness:** enforce one active incident per monitor through application logic and an appropriate database constraint/index.
- **Idempotent jobs:** retries and worker restarts must not duplicate check results or incident transitions unexpectedly.
- **Bounded checks:** every external request needs a strict timeout and response-size limit.
- **Failure isolation:** AI and email failures must not stop monitoring or incident state transitions.
- **Recovery:** define recovery thresholds explicitly; avoid resolving an incident based on one transient success unless that is the chosen policy.
- **Durable evidence:** retain the check results used to support incident summaries and analytics.
- **Observability:** log structured events with correlation identifiers while redacting secrets.

## 9. Security boundaries

The monitoring feature creates an SSRF risk because users can submit URLs for the server to request. Before a monitor can run, the system must:

- Permit only HTTP and HTTPS schemes.
- Reject loopback, private, link-local, multicast, and cloud metadata destinations.
- Resolve hostnames and validate all resolved IP addresses.
- Revalidate redirect targets or disable redirects.
- Apply connection and total-request timeouts.
- Limit response size and avoid storing arbitrary response bodies by default.
- Prevent user-configured headers from overriding internal transport/security controls.
- Redact authorization headers, cookies, and other secrets from logs and AI prompts.

Authentication and authorization must be enforced server-side on every tenant-owned resource. Passwords must be hashed; signing keys and provider credentials must remain server-side.

## 10. Technology choices

### Present in the repository

- Next.js, React, TypeScript, and Tailwind CSS for the web application.
- Express and TypeScript for the API.
- MongoDB and Mongoose for persistence and connection management.
- Zod and dotenv for environment configuration validation/loading.
- Helmet and cors for HTTP middleware.
- Pino and pino-http for structured application/request logging.
- npm workspaces for repository package management.

### Planned

- Redis and BullMQ for scheduled and retryable background jobs.
- Socket.IO for live dashboard updates.
- Resend or another email provider for notifications.
- OpenAI or Gemini for asynchronous AI-assisted analysis.
- Vitest and Supertest for automated testing.
- Docker for reproducible local and deployment environments.

## 11. Architectural trade-offs

### Modular monolith before microservices

A modular monolith keeps business logic organized while avoiding early distributed-system costs: service discovery, network failure handling, multiple deployment pipelines, and cross-service data consistency. The worker is separated because its execution model differs materially from request/response API traffic.

### MongoDB

MongoDB is selected for the initial persistence layer. Schema validation, indexes, retention policies, and query patterns still need deliberate design. Time-series volume and analytics query costs should be measured before choosing a more complex storage architecture.

### AI as an auxiliary capability

AI analysis is not part of the critical monitoring path. The platform should collect and store objective check evidence first. AI can then summarize that evidence asynchronously, with validated structured output and explicit uncertainty.

## 12. Evolution principles

- Implement and test one capability at a time.
- Keep API contracts explicit and versioned under `/api/v1`.
- Introduce shared packages only when there is real shared code to own.
- Measure database and queue load before adding infrastructure complexity.
- Keep documentation aligned with code; mark future components as planned.
- Record verification evidence in `docs/IMPLEMENT_LOGS.MD`.
