# PulseCheck Onboarding Guide

Welcome to PulseCheck. This guide explains the project, its current state, how the repository is organized, and how to make your first change.

## 1. What is PulseCheck?

PulseCheck is an API monitoring and incident-management platform under active development. Its intended workflow is to let a developer register an HTTP endpoint, check it on a schedule, retain the results, detect repeated failures, and investigate incidents using monitoring evidence.

The long-term product includes:
- Configurable HTTP/HTTPS monitors.
- Scheduled health checks and check history.
- Incident creation after repeated failures and resolution after recovery.
- Uptime, latency, and failure analytics.
- Email and real-time notifications.
- AI-assisted incident summaries and troubleshooting suggestions.

**Important:** Not all of these capabilities exist yet. The current repository is primarily the project foundation: npm workspaces, a Next.js frontend scaffold, an Express/TypeScript API, environment validation, logging, and Mongoose connection code. Authentication, monitor management, the worker, incidents, analytics, notifications, and AI analysis remain future implementation stages.

## 2. Start here

Read these documents in order:

1. [README.md](README.md) — project summary, stack, commands, and current API endpoints.
2. [ARCHITECTURE.md](ARCHITECTURE.md) — application boundaries, request flow, and design decisions.
3. [SETUP.md](SETUP.md) — detailed local installation and environment setup.
4. [docs/DEVELOPMENT_GUIDE.md](docs/DEVELOPMENT_GUIDE.md) — existing architecture rationale.
5. [docs/IMPLEMENT_LOGS.MD](docs/IMPLEMENT_LOGS.MD) — implementation stages and verification record.

## 3. Repository map

```text
PulseCheck/
├── apps/
│   ├── web/                 # Next.js frontend workspace
│   │   └── app/             # App Router pages, layout and global styles
│   └── api/                 # Express API workspace
│       └── src/
│           ├── config/      # Environment and database configuration
│           ├── middleware/  # HTTP middleware, including request logging
│           ├── utils/       # Shared API utilities, including logger
│           ├── app.ts       # Express app and route registration
│           └── server.ts    # Startup, database connection and shutdown
├── docs/                    # Project notes and implementation records
├── package.json             # npm workspaces and root scripts
├── package-lock.json        # Dependency lockfile
├── .env.example             # Example API environment variables
└── README.md
```

The `apps/worker` and `packages/shared` directories are part of the target architecture but are not present in the current tracked tree. Do not assume they are implemented.

## 4. Development workflow

### Install dependencies

From the repository root:

```bash
npm install
```

### Configure the API

Create `apps/api/.env` using the instructions in [SETUP.md](SETUP.md). Do not commit this file or share its secrets.

### Start the frontend

In terminal 1, from the repository root:

```bash
npm run dev:web
```

Open http://localhost:3000.

### Start the API

In terminal 2, from the repository root:

```bash
npm run dev --workspace=@pulsecheck/api
```

The API uses port `4000` by default and currently expects a valid MongoDB connection string.

### Verify the API

In a third terminal, try:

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

The readiness endpoint should report whether MongoDB is connected. A liveness response only confirms that the API process is responding.

## 5. How to make a change

1. Identify the correct workspace. Frontend changes belong in `apps/web`; API changes belong in `apps/api`.
2. Keep HTTP route registration in the Express app and process startup/database lifecycle in the server entry point.
3. Validate external input at system boundaries. Do not trust browser input or monitor configuration.
4. Keep secrets in environment variables; never hard-code credentials.
5. Run the relevant checks before considering a change complete.

Useful API checks:

```bash
npm run typecheck --workspace=@pulsecheck/api
npm run build --workspace=@pulsecheck/api
```

Useful frontend checks:

```bash
npm run lint:web
npm run build:web
```

## 6. Engineering rules

- Keep the API organized by business capability as the codebase grows; avoid one giant route or controller file.
- Keep slow or recurring monitoring work out of normal HTTP request handlers. The planned worker will own scheduled checks.
- Do not let AI analysis or email delivery block monitoring or incident state transitions.
- Ensure every protected resource is authorized against the user's workspace.
- Design incident creation to be idempotent so repeated failures do not create duplicate active incidents.
- Treat AI explanations as hypotheses supported by recorded evidence, not proven root causes.
- Add tests for failure paths and security boundaries, not only successful requests.
- Update the implementation log only with work actually completed and verified.

## 7. First contribution

A good first contribution is a small, testable improvement to the existing foundation: fix a health-route issue, add a focused API test, improve environment validation, or clarify a setup instruction. Avoid implementing several large features in one change.

Before opening a pull request, include:
- What changed and why.
- Which commands or tests were run.
- The actual test/build results.
- Any known limitations or follow-up work.
