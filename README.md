# PulseCheck

**API Monitoring & Incident Management Platform**

PulseCheck is a full-stack project being built to monitor HTTP APIs, record availability and response-time data, detect incidents, and help developers investigate service failures.

The long-term goal is to combine reliable scheduled monitoring with incident management, performance analytics, notifications, and evidence-based AI-assisted analysis.

> **Project status:** In active development. The repository currently contains the monorepo foundation, a Next.js web application scaffold, an Express + TypeScript API foundation, environment validation, structured logging, and MongoDB connection management. The monitoring worker, Redis/BullMQ jobs, monitor CRUD, incident lifecycle, analytics, notifications, and AI analysis are planned work—not completed features.

---

## Contents

- [Project goals](#project-goals)
- [Current implementation status](#current-implementation-status)
- [Technology stack](#technology-stack)
- [Architecture](#architecture)
- [Repository structure](#repository-structure)
- [Prerequisites](#prerequisites)
- [Local setup](#local-setup)
- [Run the frontend](#run-the-frontend)
- [Run the backend](#run-the-backend)
- [Environment variables](#environment-variables)
- [Current API endpoints](#current-api-endpoints)
- [Planned API areas](#planned-api-areas)
- [How the monitoring system will work](#how-the-monitoring-system-will-work)
- [Security and reliability](#security-and-reliability)
- [Development commands](#development-commands)
- [Roadmap](#roadmap)
- [Documentation](#documentation)

## Project goals

Developers often discover API failures only after a user reports a problem or a manual test fails. PulseCheck aims to provide a central place to:

- Register HTTP/HTTPS endpoints and configure how they should be checked.
- Run health checks on a schedule and record status codes, latency, timeouts, and errors.
- Detect repeated failures and create incidents without creating duplicate active incidents.
- Resolve incidents when configured recovery conditions are met.
- Review uptime, response-time trends, and failure history.
- Receive email and real-time incident updates.
- Get AI-assisted incident summaries and troubleshooting suggestions grounded in monitoring evidence.

AI-generated causes will be presented as hypotheses, not confirmed diagnoses. Monitoring and incident handling must continue even if an AI or email provider is unavailable.

## Current implementation status

| Area | Status | Notes |
|---|---|---|
| npm workspaces monorepo | Implemented | Root workspaces include `apps/*` and `packages/*` |
| Next.js frontend workspace | Scaffolded | App Router project exists in `apps/web` |
| Express API workspace | Implemented | TypeScript API entry points and middleware exist |
| Environment validation | Implemented in API | Zod validates runtime configuration |
| Structured logging | Implemented in API | Pino and pino-http; pino-pretty for development |
| MongoDB integration | Code implemented | Mongoose connection lifecycle and readiness check; verify with your own Atlas/local connection |
| User authentication and workspaces | Planned | Not implemented yet |
| Monitor CRUD and scheduled checks | Planned | Not implemented yet |
| Redis and BullMQ worker | Planned | Not implemented yet |
| Incident lifecycle and analytics | Planned | Not implemented yet |
| Email, Socket.IO, AI analysis | Planned | Not implemented yet |
| Automated test suite | Planned | Not implemented yet |

A feature should be treated as complete only after its implementation and verification are recorded in the project implementation log.

## Technology stack

### Currently present in the repository

| Layer | Technology / library | Purpose |
|---|---|---|
| Web framework | Next.js 16 | Frontend application and App Router |
| UI library | React 19 | Component-based user interface |
| Language | TypeScript | Static typing across frontend and backend |
| Styling | Tailwind CSS 4 | Utility-first styling |
| Web linting | ESLint | Frontend code linting |
| Server runtime | Node.js | Backend JavaScript runtime |
| API framework | Express 5 | HTTP API and middleware |
| Database | MongoDB | Planned persistent application data; connection code is present |
| ODM | Mongoose 9 | MongoDB connection and future data models |
| Configuration | dotenv | Loads environment variables |
| Validation | Zod 4 | Runtime environment validation; also intended for request validation |
| HTTP security | Helmet | Adds security-related HTTP headers |
| CORS | cors | Controls cross-origin browser access |
| Logging | Pino, pino-http | Structured application and HTTP request logs |
| Development logging | pino-pretty | Readable local log output |
| Authentication libraries | jsonwebtoken, bcryptjs | Installed for planned JWT authentication and password hashing |
| TypeScript execution | tsx | Runs the API TypeScript entry point in development |
| Package management | npm workspaces | Manages multiple applications in one repository |

### Planned technologies

These are architectural choices for upcoming stages. They are not all installed or wired into the current code yet.

| Technology | Intended responsibility |
|---|---|
| Redis | Queue and job state storage |
| BullMQ | Scheduled and retryable background jobs |
| Separate Node.js worker | Executes scheduled endpoint checks |
| Socket.IO | Real-time monitor and incident updates |
| Resend or another email provider | Incident and recovery notifications |
| OpenAI or Gemini API | Evidence-based incident analysis |
| Vitest + Supertest | Unit and API integration testing |
| Docker | Reproducible local and deployment environments |

## Architecture

PulseCheck is planned as a **monorepo with a modular-monolith API and a separate background worker**.

A monorepo is a source-code organization strategy: related applications live in one repository and are managed with npm workspaces. It does not mean every application runs as one process. The frontend, API, and worker can be started and deployed independently.

### Current architecture

```mermaid
flowchart LR
    Browser[Browser] --> Web[Next.js Web App]
    Web -->|HTTP requests| API[Express API]
    API --> Config[Zod Environment Config]
    API --> Logs[Pino Logging]
    API --> DB[(MongoDB via Mongoose)]
```

### Target architecture

```mermaid
flowchart TD
    User[User] --> Web[Next.js Dashboard]
    Web --> API[Express REST API]
    API --> Auth[Authentication and Authorization]
    API --> DB[(MongoDB)]
    API --> Queue[Redis and BullMQ]
    Queue --> Worker[Monitoring Worker]
    Worker --> Target[Configured External APIs]
    Worker --> DB
    Worker --> Incidents[Incident Detection]
    Incidents --> AIQueue[AI Analysis Job]
    AIQueue --> AI[AI Provider]
    Incidents --> Notify[Notification Service]
    Notify --> Email[Email Provider]
    API --> Socket[Socket.IO]
    Incidents --> Socket
    AI --> Socket
    Socket --> Web
```

### Why this design?

- **Next.js frontend:** provides the web application and interactive dashboard.
- **Express API:** handles HTTP requests, validation, authentication, authorization, and application business logic.
- **MongoDB:** stores users, workspaces, monitors, check results, incidents, and analysis records as the product grows.
- **Separate worker:** prevents recurring checks and slow external requests from occupying normal API request handlers.
- **Redis + BullMQ:** will coordinate scheduled checks, retries, and background work.
- **AI as an asynchronous task:** an unavailable LLM must not stop health checks or incident state transitions.

The project starts with a modular monolith rather than microservices to avoid unnecessary deployment and distributed-systems complexity.

## Repository structure

The tree below reflects the **current tracked repository**, not the future architecture.

```text
PulseCheck/
├── apps/
│   ├── api/
│   │   ├── src/
│   │   │   ├── config/
│   │   │   │   ├── database.ts       # Mongoose connection lifecycle and DB status
│   │   │   │   └── env.ts            # Loads and validates environment variables
│   │   │   ├── middleware/
│   │   │   │   └── http-logger.ts    # HTTP request logging middleware
│   │   │   ├── utils/
│   │   │   │   └── logger.ts         # Shared Pino logger configuration
│   │   │   ├── app.ts                # Express app, middleware, health routes
│   │   │   └── server.ts             # Database connection, server startup, shutdown
│   │   ├── package.json              # API dependencies and scripts
│   │   └── tsconfig.json             # API TypeScript compiler configuration
│   │
│   └── web/
│       ├── app/
│       │   ├── favicon.ico           # Browser tab icon
│       │   ├── globals.css           # Global styles
│       │   ├── layout.tsx            # Root layout for the Next.js app
│       │   └── page.tsx              # Current home page
│       ├── public/                   # Static frontend assets
│       ├── eslint.config.mjs         # Frontend lint configuration
│       ├── next.config.ts            # Next.js configuration
│       ├── package.json              # Frontend dependencies and scripts
│       └── tsconfig.json             # Frontend TypeScript configuration
│
├── docs/
│   ├── DEVELOPMENT_GUIDE.md          # Architecture and development decisions
│   ├── IMPLEMENT_LOGS.MD             # Stage-wise implementation record
│   └── REQUIREMENTS.md               # Requirements document (currently a placeholder)
│
├── .env.example                      # Example API environment configuration
├── .gitignore                        # Ignores secrets, dependencies and build output
├── package.json                      # npm workspace configuration and root scripts
├── package-lock.json                 # Root dependency lockfile
└── README.md
```

### Important folders and files

- `apps/web` is the Next.js frontend workspace. Its `app/` directory contains the App Router routes and layouts.
- `apps/api` is the Express backend workspace. It owns API startup, middleware, environment configuration, logging, and database connectivity.
- `apps/api/src/app.ts` creates and configures the Express application. It should contain route registration and middleware, not server startup.
- `apps/api/src/server.ts` connects to MongoDB before listening for HTTP requests and handles graceful shutdown.
- `apps/api/src/config/env.ts` validates required configuration at startup so invalid configuration fails early.
- `apps/api/src/config/database.ts` centralizes Mongoose connection and disconnection logic.
- `apps/api/src/middleware/http-logger.ts` attaches structured HTTP request logging.
- `apps/api/src/utils/logger.ts` provides the shared application logger.
- `docs/DEVELOPMENT_GUIDE.md` records key architecture decisions and their reasoning.
- `docs/IMPLEMENT_LOGS.MD` records implementation progress and verification results.

As new modules are implemented, the structure will grow to include feature-specific routes, controllers, services, models, validators, queues, and worker code. Those directories are intentionally not shown as current files until they exist.

## Prerequisites

Install the following before starting development:

- Node.js (use a current LTS release)
- npm (included with Node.js)
- Git
- MongoDB Atlas account, or a reachable MongoDB instance

Redis is **not required for the current API foundation**. It will be needed when the BullMQ monitoring worker is implemented.

## Local setup

### 1. Clone the repository

```bash
git clone https://github.com/kunal-yelgate/PulseCheck.git
cd PulseCheck
```

### 2. Install workspace dependencies

Run this once from the repository root:

```bash
npm install
```

npm workspaces install and link the dependencies for the configured workspaces. You do not need to run a separate install inside each app for the normal root-workspace workflow.

### 3. Configure MongoDB

Create a MongoDB Atlas cluster, database user, and network access rule. Copy the MongoDB driver connection string and use the database name `pulsecheck`.

Create the API environment file at:

```text
apps/api/.env
```

You can copy the root example first:

**PowerShell**
```powershell
Copy-Item .env.example apps/api/.env
```

**Bash**
```bash
cp .env.example apps/api/.env
```

Then replace `MONGODB_URI` in `apps/api/.env` with your own connection string:

```env
MONGODB_URI=mongodb+srv://<DB_USERNAME>:<URL_ENCODED_PASSWORD>@<CLUSTER_HOST>/pulsecheck?retryWrites=true&w=majority
```

Replace the placeholders with your Atlas values. URL-encode special characters in the database password. Do not commit `apps/api/.env`, paste credentials into issues, or expose the URI in frontend code. The repository's `.gitignore` excludes `.env` files.

The root `.env.example` currently shows a local MongoDB example; for Atlas development, replace that value in your private `apps/api/.env` file as shown above.

## Run the frontend

From the repository root:

```bash
npm run dev:web
```

Open [http://localhost:3000](http://localhost:3000).

The frontend workspace is located at `apps/web`. Its own development command is `npm run dev --workspace=@pulsecheck/web`.

## Run the backend

Make sure `apps/api/.env` contains a valid `MONGODB_URI`.

From the repository root:

```bash
npm run dev --workspace=@pulsecheck/api
```

The API is configured to listen on port `4000` by default. The server connects to MongoDB before it starts accepting HTTP requests.

For a clean local workflow, run the frontend and backend in separate terminal windows.

## Environment variables

The API currently validates these variables in `apps/api/src/config/env.ts`:

| Variable | Required | Default | Purpose |
|---|---|---|---|
| `NODE_ENV` | No | `development` | Runtime environment |
| `PORT` | No | `4000` | Express API port |
| `CLIENT_URL` | No | `http://localhost:3000` | Allowed frontend origin for CORS |
| `LOG_LEVEL` | No | `info` | Pino logging level |
| `MONGODB_URI` | Yes | None | MongoDB connection string |

Example non-secret configuration:

```env
NODE_ENV=development
PORT=4000
CLIENT_URL=http://localhost:3000
LOG_LEVEL=info
MONGODB_URI=mongodb+srv://<DB_USERNAME>:<URL_ENCODED_PASSWORD>@<CLUSTER_HOST>/pulsecheck?retryWrites=true&w=majority
```

Keep real values in `apps/api/.env`. Never put database credentials, JWT secrets, or AI provider keys in the README or frontend environment variables.

## Current API endpoints

The current API exposes health-check routes only. Monitor, authentication, workspace, incident, and analytics endpoints have not been implemented yet.

Base URL: `http://localhost:4000`

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/v1/health` | Basic API health response |
| GET | `/api/v1/health/live` | Liveness check: confirms the API process responds |
| GET | `/api/v1/health/ready` | Readiness check: reports whether MongoDB is connected |

### Test the endpoints

**PowerShell**
```powershell
Invoke-RestMethod http://localhost:4000/api/v1/health
Invoke-RestMethod http://localhost:4000/api/v1/health/live
Invoke-RestMethod http://localhost:4000/api/v1/health/ready
```

**Bash**
```bash
curl -i http://localhost:4000/api/v1/health
curl -i http://localhost:4000/api/v1/health/live
curl -i http://localhost:4000/api/v1/health/ready
```

Expected readiness behavior:

- HTTP `200` when MongoDB is connected.
- HTTP `503` when MongoDB is disconnected.

A successful liveness response does not prove that MongoDB is available; use the readiness endpoint to check that dependency.

## Planned API areas

The following are target API groups, **not currently available routes**. Exact paths and request/response contracts will be documented when implemented.

| API area | Planned responsibility |
|---|---|
| Authentication | Registration, login, token/session handling |
| Users | Profile and account management |
| Workspaces | Workspace creation and membership |
| Monitors | Create, read, update, delete, pause, and resume monitors |
| Health checks | Query check history and status |
| Incidents | List, inspect, acknowledge, and resolve incidents |
| Analytics | Uptime, latency, and failure-rate summaries |
| Notifications | Notification preferences and delivery history |
| AI analysis | Retrieve incident summaries, evidence, and recommendations |

## How the monitoring system will work

The planned monitoring lifecycle is:

1. A user creates a monitor with a URL, HTTP method, expected status codes, interval, timeout, and optional headers.
2. The API validates the configuration and verifies that the target is safe to monitor.
3. The API stores the monitor and schedules recurring work through BullMQ.
4. A separate worker performs the HTTP request and measures its duration.
5. The worker records the outcome, including status code, latency, timeout, or error.
6. Failure and recovery thresholds determine whether an incident should be opened or resolved.
7. Notification and AI analysis tasks run asynchronously.
8. The dashboard receives updates and displays monitor health, incident history, and analytics.

The worker must be independent of the API request lifecycle. A slow endpoint, retry, email failure, or AI provider outage must not block normal API requests or stop unrelated monitors.

## Security and reliability

Security requirements for the monitoring engine include:

- Allow only supported HTTP and HTTPS targets.
- Prevent Server-Side Request Forgery (SSRF): block localhost, private, link-local, and cloud metadata addresses.
- Resolve and validate DNS results and re-check redirect destinations before following them.
- Apply strict request timeouts and response-size limits.
- Do not forward application credentials or internal headers to user-configured endpoints.
- Enforce workspace-level authorization on every protected resource.
- Hash passwords and protect authentication secrets.
- Never expose database or AI credentials to the browser.
- Redact secrets and sensitive headers from logs and AI evidence.
- Validate incoming data and structured AI responses.

Reliability requirements include:

- Do not create multiple active incidents for the same monitor.
- Make job retries and worker restarts safe to handle.
- Keep monitoring and incident state transitions operational when AI analysis fails.
- Treat AI output as advisory evidence, not an authoritative root-cause determination.

These are design requirements; they should only be described as implemented after the relevant code and security tests exist.

## Development commands

Run commands from the repository root unless specified otherwise.

| Command | Purpose |
|---|---|
| `npm install` | Install workspace dependencies |
| `npm run dev:web` | Start the Next.js frontend |
| `npm run dev --workspace=@pulsecheck/api` | Start the Express API in watch mode |
| `npm run lint:web` | Run frontend ESLint |
| `npm run build:web` | Build the frontend |
| `npm run typecheck --workspace=@pulsecheck/api` | Type-check the API |
| `npm run build --workspace=@pulsecheck/api` | Compile the API TypeScript project |

## Roadmap

Development is incremental. The planned order is:

1. **Foundation:** monorepo, frontend scaffold, Express API, environment validation, logging, and database connection.
2. **Data and identity:** database models, authentication, and workspace authorization.
3. **Monitor management:** monitor schema, validation, and CRUD API.
4. **Monitoring engine:** Redis, BullMQ, worker process, scheduled checks, retries, and check history.
5. **Incident lifecycle:** failure thresholds, deduplication, recovery rules, and incident history.
6. **Analytics:** uptime, latency, failure rates, and time-series views.
7. **Notifications and real-time:** email delivery and Socket.IO events.
8. **AI-assisted investigation:** evidence collection, structured LLM output, validation, and asynchronous retries.
9. **Hardening:** unit, integration, and security tests, including SSRF and workspace authorization tests.
10. **Deployment:** deploy web, API, worker, MongoDB, and Redis with production configuration and monitoring.

The priority is a reliable monitoring and incident lifecycle before adding advanced AI, RAG, multi-region checks, or microservices.

## Documentation

- [Development guide](docs/DEVELOPMENT_GUIDE.md) — architecture choices and engineering rationale.
- [Implementation log](docs/IMPLEMENT_LOGS.MD) — completed stages and verification notes.
- [Requirements](docs/REQUIREMENTS.md) — project requirements (being developed).

## Contributing

This project is under active development. For a change, keep the implementation focused, run the relevant type checks/builds, and update the implementation log with what was actually changed and verified.

## License

No license has been added yet. Until a license is added, the repository is not explicitly granted open-source reuse permissions.
