# PulseCheck AI 🚀
### Intelligent API Monitoring, Incident Management & Root-Cause Analysis Platform

![Status](https://img.shields.io/badge/Status-In%20Development-orange)
![Node.js](https://img.shields.io/badge/Node.js-Backend-green)
![React](https://img.shields.io/badge/React-Frontend-blue)
![MongoDB](https://img.shields.io/badge/MongoDB-Database-green)
![AI](https://img.shields.io/badge/AI-Enabled-purple)

**PulseCheck AI** is a full-stack API monitoring and incident management platform that helps developers and engineering teams monitor API availability, identify performance problems, detect failures, and understand incidents through AI-powered analysis.

Instead of manually checking endpoints, searching through logs, and investigating failures, developers can use PulseCheck AI to automatically monitor their APIs, receive incident notifications, view performance analytics, and get evidence-based troubleshooting recommendations.

---

# 1. What Is PulseCheck AI?

PulseCheck AI is an API observability and monitoring platform designed for developers, backend engineers, startups, and engineering teams.

Users can register their API endpoints and configure monitoring intervals. The platform periodically sends HTTP requests to these endpoints and records:

- HTTP status codes.
- API response times.
- Endpoint availability.
- Request failures and timeouts.
- Historical health-check records.

When an endpoint repeatedly fails or becomes unusually slow, PulseCheck AI automatically creates an incident.

Its AI analysis service then examines the available monitoring evidence and generates:

- Incident summaries.
- Possible root-cause hypotheses.
- Relevant observations from monitoring history.
- Suggested troubleshooting steps.

The goal is to help developers move from simply knowing that an API is down to understanding what might have happened and what they should investigate next.

# 2. Real-World Problem Statement

## The problem developers face

Modern applications depend on multiple APIs and backend services. If one endpoint becomes unavailable, slow, or starts returning unexpected errors, it can affect the entire application.

Developers commonly face the following problems:

### Problem 1: No continuous API monitoring

Developers often test APIs manually using tools such as Postman or browser requests.

This only tells them whether an endpoint works at the moment they test it.

It does not continuously monitor availability or notify them when an endpoint fails later.

### Problem 2: Delayed failure detection

An API can stop working without developers immediately knowing about it.

This can cause:
- Failed user requests.
- Broken frontend functionality.
- Interrupted application workflows.
- Poor user experience.
- Loss of customer trust.

### Problem 3: Difficult incident investigation

When an API fails, developers may need to investigate:

- HTTP status codes.
- Server response times.
- Error messages.
- Recent failures.
- Historical monitoring records.

Manually collecting and comparing this information takes time.

### Problem 4: Lack of historical performance visibility

Without monitoring history, developers may struggle to understand:

- How frequently an endpoint fails.
- Whether response times are increasing.
- Which endpoint is least reliable.
- Whether an incident is recurring.

### Problem 5: No immediate troubleshooting guidance

Traditional monitoring tools can report that an endpoint has failed, but developers still need to investigate the reason.

Understanding the available evidence and deciding what to investigate next can be challenging, especially for small teams.

## Core problem statement

> Developers and engineering teams lack a simple, centralized system that continuously monitors API health, detects incidents, tracks historical performance, and helps them investigate failures quickly.

# 3. How PulseCheck AI Solves These Problems

PulseCheck AI combines automated API monitoring, background job processing, incident management, performance analytics, notifications, and AI-assisted investigation.

| Real-world problem | PulseCheck AI solution |
|---|---|
| Manual API testing | Automated scheduled health checks |
| Delayed failure detection | Automatic failure detection |
| Difficult incident investigation | Centralized incident history |
| No performance visibility | Uptime and latency analytics |
| Manual incident reporting | Automatic incident creation |
| Difficult troubleshooting | AI-generated incident analysis |
| Missed failures | Email and real-time notifications |

## Main capabilities

### 1. Automated API Monitoring

Users can register API endpoints and configure:

- Endpoint URL.
- HTTP method.
- Request headers.
- Request timeout.
- Monitoring interval.
- Expected status codes.

The monitoring worker periodically executes health checks and stores their results.

### 2. Incident Management

When an endpoint repeatedly fails, the system can automatically create an incident.

Each incident contains:

- Affected monitor.
- Failure reason.
- First detected time.
- Last detected time.
- Incident status.
- Related health-check records.
- Resolution time.

The incident is resolved when the endpoint recovers according to the configured recovery rules.

### 3. Performance Analytics

The dashboard provides:

- Overall uptime percentage.
- Average response time.
- Failure rate.
- Total checks.
- Successful checks.
- Failed checks.
- Historical response-time trends.

### 4. AI-Powered Root-Cause Analysis

When an incident occurs, the AI service receives relevant monitoring evidence.

It analyzes:

- Recent HTTP status codes.
- Error messages.
- Response-time changes.
- Timeout information.
- Previous related incidents.
- Recent health-check history.

It generates a structured analysis containing:

- Incident summary.
- Observed evidence.
- Possible root causes.
- Suggested investigation steps.
- Confidence or uncertainty.

**Important:** AI-generated causes are hypotheses, not guaranteed diagnoses. The system must distinguish observed facts from AI-generated suggestions.

### 5. Notifications and Real-Time Updates

Users receive notifications when:

- An API becomes unhealthy.
- A new incident is created.
- An incident is resolved.
- AI analysis becomes available.

Socket.IO delivers live dashboard updates, while email notifications keep users informed when they are away.

# 4. Target Users

PulseCheck AI is designed for:

1. **Individual Developers:** Monitor personal projects and deployed APIs.
2. **Backend Developers:** Track API availability and performance.
3. **Startups:** Monitor production endpoints without building their own monitoring infrastructure.
4. **Development Teams:** Share monitors, incidents, and operational visibility.
5. **Students:** Learn API monitoring, backend architecture, background processing, and observability.

# 5. Project Features

## Core Features — MVP

- User registration and login.
- JWT-based authentication.
- User profile management.
- Workspace creation.
- Monitor creation, editing, and deletion.
- Configurable HTTP health checks.
- Scheduled monitoring.
- Response-time tracking.
- Health-check history.
- Automatic incident detection.
- Incident resolution.
- Dashboard analytics.
- Email notifications.
- AI-powered incident summaries and analysis.
- Secure API endpoint validation.

## Advanced Features — Future Scope

- Team invitations.
- Role-based access control.
- Advanced anomaly detection.
- AI search across historical incidents.
- Custom alert rules.
- Public status pages.
- Webhook notifications.
- Incident reports and exports.
- Multiple monitoring regions.
- Service dependency visualization.

These advanced features should be added only after the core monitoring system works reliably.

# 6. System Architecture

PulseCheck AI follows a modular monolithic backend architecture with a separate background worker process.

This keeps the system understandable and maintainable while separating time-consuming monitoring jobs from normal API requests.

## High-Level Architecture

```mermaid
flowchart TD
    U[Developer / User] --> UI[React Dashboard]
    UI --> API[Express REST API]

    API --> AUTH[Authentication and RBAC]
    API --> DB[(MongoDB)]
    API --> Q[Redis and BullMQ]

    Q --> W[Monitoring Worker]
    W --> HTTP[External API Endpoints]

    HTTP --> W
    W --> DB
    W --> INC[Incident Detection]

    INC --> AI[AI Analysis Service]
    AI --> LLM[LLM Provider]
    AI --> DB

    INC --> NOTIFY[Notification Service]
    NOTIFY --> EMAIL[Email Provider]

    API --> WS[Socket.IO]
    INC --> WS
    AI --> WS

    WS --> UI
```

## Architecture Components

### Frontend — React

Responsible for:

- User interface.
- Authentication screens.
- Dashboard.
- Monitor management.
- Incident management.
- Analytics charts.
- AI analysis presentation.
- Real-time updates.

### Backend — Node.js and Express

Responsible for:

- REST API endpoints.
- Authentication and authorization.
- Input validation.
- Business logic.
- Monitor management.
- Incident management.
- AI service coordination.
- Notification coordination.

### Database — MongoDB

Stores:

- Users.
- Workspaces.
- Workspace memberships.
- Monitors.
- Health-check results.
- Incidents.
- Notifications.
- AI analysis results.

### Redis and BullMQ

Responsible for:

- Background job queues.
- Scheduled monitoring jobs.
- Retry handling.
- Job state management.
- Separating monitoring work from API requests.

### Monitoring Worker

The worker executes scheduled health checks independently of the Express API server.

Its responsibilities include:

1. Retrieve monitoring jobs.
2. Execute HTTP requests.
3. Measure response time.
4. Capture status codes and errors.
5. Save monitoring results.
6. Evaluate incident rules.
7. Trigger notifications and AI analysis when appropriate.

### AI Analysis Service

Responsible for:

- Collecting relevant incident evidence.
- Preparing structured prompts.
- Calling the configured LLM provider.
- Validating structured AI responses.
- Saving analysis results.
- Publishing analysis updates.

AI analysis runs asynchronously and must never block normal monitoring operations.

### Socket.IO

Responsible for real-time updates, including:

- Monitor status changes.
- Incident creation.
- Incident resolution.
- AI analysis completion.

# 7. Complete Project Flow

## Flow 1: User Registration and Login

1. User opens PulseCheck AI.
2. User registers using name, email, and password.
3. Backend validates the input.
4. Password is securely hashed.
5. User record is stored in MongoDB.
6. Backend issues authentication tokens.
7. User accesses the dashboard.

## Flow 2: Create an API Monitor

1. User opens the monitor creation page.
2. User enters an API URL.
3. User selects an HTTP method.
4. User configures the interval and timeout.
5. Backend validates the configuration.
6. Backend checks whether the target is permitted.
7. Monitor configuration is saved in MongoDB.
8. A monitoring job is scheduled through BullMQ.

## Flow 3: Automated Health Check

1. BullMQ makes a scheduled job available.
2. Monitoring worker retrieves the job.
3. Worker executes the configured HTTP request.
4. Worker measures response time.
5. Worker records status code and request outcome.
6. Result is stored in MongoDB.
7. Monitoring rules evaluate the result.
8. Dashboard receives an updated monitor status.

## Flow 4: Incident Detection

1. A monitor begins returning failures.
2. The system evaluates consecutive failure rules.
3. Once the configured threshold is reached, an incident is created.
4. The incident is stored in MongoDB.
5. Notification service sends an alert.
6. Socket.IO publishes the incident event.
7. AI analysis is queued.

The system should avoid creating duplicate active incidents for the same monitor.

## Flow 5: AI Root-Cause Analysis

1. An incident is created.
2. Relevant health-check history is collected.
3. The AI service prepares a structured evidence package.
4. The evidence is sent to the configured LLM provider.
5. The LLM returns structured analysis.
6. Backend validates the response.
7. AI analysis is stored in MongoDB.
8. Dashboard displays the summary, evidence, hypotheses, and recommendations.

If the AI provider fails, the incident remains active and monitoring continues. AI analysis can be retried separately.

## Flow 6: Incident Recovery

1. Monitoring worker detects successful checks.
2. Recovery rules evaluate consecutive successful results.
3. Incident is marked resolved.
4. Resolution time is recorded.
5. Notification is sent.
6. Dashboard updates in real time.

# 8. Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | React.js | User interface |
| Language | TypeScript | Type safety |
| Styling | Tailwind CSS | Responsive UI |
| Backend | Node.js | Server runtime |
| API Framework | Express.js | REST API |
| Database | MongoDB | Persistent data |
| ODM | Mongoose | Data modeling |
| Authentication | JWT + bcrypt | Authentication |
| Queue | BullMQ | Background jobs |
| Queue Storage | Redis | Job management |
| Real-time | Socket.IO | Live updates |
| AI | OpenAI API / Gemini API | Incident analysis |
| Validation | Zod | Input and output validation |
| Testing | Vitest or Jest + Supertest | Automated tests |
| Containerization | Docker | Reproducible environment |
| Version Control | Git + GitHub | Source management |

## Recommended architecture choice

Start with one Express application and one separate monitoring worker process.

Do not introduce microservices or Kubernetes during the initial implementation. They add operational complexity without being necessary for this project.

# 9. Database Design

The following collections form the initial data model.

## Users

```javascript
{
  _id,
  name,
  email,
  passwordHash,
  createdAt,
  updatedAt
}
```

## Workspaces

```javascript
{
  _id,
  name,
  ownerId,
  createdAt,
  updatedAt
}
```

## WorkspaceMembers

```javascript
{
  _id,
  workspaceId,
  userId,
  role,
  joinedAt
}
```

## Monitors

```javascript
{
  _id,
  workspaceId,
  name,
  url,
  method,
  headers,
  intervalSeconds,
  timeoutMs,
  expectedStatusCodes,
  failureThreshold,
  recoveryThreshold,
  status,
  lastCheckedAt,
  createdAt,
  updatedAt
}
```

## HealthCheckResults

```javascript
{
  _id,
  monitorId,
  statusCode,
  responseTimeMs,
  success,
  errorType,
  errorMessage,
  checkedAt
}
```

## Incidents

```javascript
{
  _id,
  monitorId,
  workspaceId,
  title,
  status,
  startedAt,
  lastFailureAt,
  resolvedAt,
  failureCount,
  createdAt
}
```

## AIAnalyses

```javascript
{
  _id,
  incidentId,
  provider,
  model,
  summary,
  observations,
  possibleCauses,
  recommendations,
  confidence,
  analysisStatus,
  createdAt
}
```

## Notifications

```javascript
{
  _id,
  workspaceId,
  userId,
  incidentId,
  type,
  channel,
  status,
  sentAt,
  createdAt
}
```

**Database design note:** These are initial conceptual schemas. Production implementation should add appropriate indexes, retention policies, validation, and workspace ownership checks. Sensitive request headers and secrets must never be stored or returned carelessly.

# 10. REST API Endpoints

Base URL:

```text
/api/v1
```

Authentication should be required for protected endpoints. Every workspace resource must be checked against the authenticated user's membership and permissions.

## A. Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Register a user |
| POST | `/auth/login` | Login |
| POST | `/auth/refresh` | Refresh access token |
| POST | `/auth/logout` | Logout / revoke refresh session |
| GET | `/auth/me` | Get current user |

## B. User Management

| Method | Endpoint | Description |
|---|---|---|
| GET | `/users/me` | Get profile |
| PATCH | `/users/me` | Update profile |
| PATCH | `/users/me/password` | Change password |

## C. Workspace Management

| Method | Endpoint | Description |
|---|---|---|
| POST | `/workspaces` | Create workspace |
| GET | `/workspaces` | List user's workspaces |
| GET | `/workspaces/:workspaceId` | Get workspace |
| PATCH | `/workspaces/:workspaceId` | Update workspace |
| DELETE | `/workspaces/:workspaceId` | Delete workspace |
| GET | `/workspaces/:workspaceId/members` | List members |
| POST | `/workspaces/:workspaceId/invitations` | Invite member |
| PATCH | `/workspaces/:workspaceId/members/:userId` | Update member role |
| DELETE | `/workspaces/:workspaceId/members/:userId` | Remove member |

## D. Monitor Management

| Method | Endpoint | Description |
|---|---|---|
| POST | `/workspaces/:workspaceId/monitors` | Create monitor |
| GET | `/workspaces/:workspaceId/monitors` | List monitors |
| GET | `/monitors/:monitorId` | Get monitor details |
| PATCH | `/monitors/:monitorId` | Update monitor |
| DELETE | `/monitors/:monitorId` | Delete monitor |
| POST | `/monitors/:monitorId/pause` | Pause monitoring |
| POST | `/monitors/:monitorId/resume` | Resume monitoring |
| POST | `/monitors/:monitorId/check-now` | Request manual check |
| GET | `/monitors/:monitorId/checks` | Get check history |

## E. Incident Management

| Method | Endpoint | Description |
|---|---|---|
| GET | `/workspaces/:workspaceId/incidents` | List incidents |
| GET | `/incidents/:incidentId` | Get incident details |
| POST | `/incidents/:incidentId/acknowledge` | Acknowledge incident |
| POST | `/incidents/:incidentId/resolve` | Manually resolve incident |
| GET | `/incidents/:incidentId/timeline` | Get incident timeline |
| GET | `/incidents/:incidentId/analysis` | Get AI analysis |

## F. Analytics

| Method | Endpoint | Description |
|---|---|---|
| GET | `/workspaces/:workspaceId/analytics/overview` | Dashboard overview |
| GET | `/monitors/:monitorId/analytics` | Monitor analytics |
| GET | `/workspaces/:workspaceId/analytics/uptime` | Workspace uptime |
| GET | `/workspaces/:workspaceId/analytics/response-time` | Response-time trends |

## G. AI Analysis

| Method | Endpoint | Description |
|---|---|---|
| POST | `/incidents/:incidentId/analyze` | Request AI analysis |
| GET | `/incidents/:incidentId/analysis` | Retrieve analysis |
| POST | `/incidents/:incidentId/analysis/regenerate` | Regenerate analysis |

The analysis endpoints should enqueue jobs rather than wait synchronously for the LLM response.

## H. Notifications

| Method | Endpoint | Description |
|---|---|---|
| GET | `/notifications` | List notifications |
| PATCH | `/notifications/:notificationId/read` | Mark notification as read |
| PATCH | `/notifications/read-all` | Mark all as read |
| GET | `/notification-preferences` | Get preferences |
| PATCH | `/notification-preferences` | Update preferences |

## API Design Standards

All endpoints should use:

- Consistent JSON response structures.
- Proper HTTP status codes.
- Centralized error handling.
- Request validation.
- Authentication middleware.
- Authorization middleware.
- Pagination and filtering for large lists.
- Rate limiting for sensitive endpoints.
- API versioning.

Example response:

```json
{
  "success": true,
  "message": "Monitor created successfully",
  "data": {
    "id": "monitor_id",
    "name": "Production API",
    "status": "pending"
  }
}
```

# 11. AI Integration Design

The AI layer is one of the important differentiating features of PulseCheck AI.

## What information should AI receive?

The AI service should receive a limited, sanitized evidence package, such as:

```json
{
  "incident": {
    "status": "open",
    "startedAt": "2026-12-06T10:00:00Z"
  },
  "monitor": {
    "name": "Payment API",
    "method": "POST"
  },
  "observations": {
    "recentStatusCodes": [200, 200, 500, 500, 500],
    "averageResponseTimeMs": 1200,
    "recentResponseTimeMs": 4200,
    "failureCount": 3
  },
  "errorMessages": [
    "HTTP 500 Internal Server Error"
  ]
}
```

This is illustrative sample data, not an actual incident.

## Expected AI response

```json
{
  "summary": "The Payment API is experiencing repeated server errors.",
  "observations": [
    "Three consecutive failed checks were recorded.",
    "Response time increased compared with the earlier baseline."
  ],
  "possibleCauses": [
    {
      "cause": "Application server issue",
      "reason": "Repeated HTTP 500 responses",
      "confidence": "medium"
    }
  ],
  "recommendations": [
    "Inspect application error logs.",
    "Check recent deployments.",
    "Verify database connectivity."
  ],
  "limitations": [
    "The available monitoring evidence cannot establish the exact root cause."
  ]
}
```

## AI implementation requirements

1. Use an LLM API through a backend-only service.
2. Never expose API keys in the frontend.
3. Use structured output and validate it with Zod.
4. Sanitize logs and remove credentials, tokens, and sensitive payloads.
5. Set timeouts, retries, and token limits.
6. Store analysis results and model metadata.
7. Keep monitoring operational when AI fails.
8. Evaluate analysis quality using known incident scenarios.

## Future AI improvements

- Search historical incidents using embeddings.
- Retrieve similar past incidents.
- Compare recurring failure patterns.
- Generate incident reports.
- Add natural-language analytics queries.

RAG should be a later feature, not a requirement for the first working version.

# 12. Security Considerations

Security is a core part of this project because users can submit arbitrary URLs for monitoring.

## Server-Side Request Forgery (SSRF)

An attacker could attempt to make the monitoring worker access internal services instead of public APIs.

For example:

- `localhost`
- Private network IP addresses.
- Internal company services.
- Cloud metadata endpoints.

### Mitigation

- Allow only HTTP and HTTPS.
- Reject localhost and private IP addresses.
- Resolve DNS and validate every resolved IP address.
- Revalidate DNS when executing checks.
- Block unsafe redirects or validate every redirect destination.
- Enforce outbound network restrictions.
- Apply strict request timeouts.
- Prevent access to cloud metadata endpoints.
- Never forward internal credentials to user-configured endpoints.

URL validation alone is insufficient against DNS rebinding and redirect-based SSRF. Enforce network-level egress restrictions wherever possible.

## Other Security Measures

- Hash passwords using bcrypt or Argon2.
- Implement short-lived access tokens and secure refresh sessions.
- Use role-based workspace authorization.
- Validate and sanitize inputs.
- Rate-limit login and sensitive endpoints.
- Secure CORS configuration.
- Protect secrets using environment variables.
- Avoid logging authorization headers and sensitive data.
- Validate AI responses before storing or displaying them.
- Restrict access to incident records by workspace.

# 13. Suggested Folder Structure

```text
pulsecheck-ai/
│
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── layouts/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── context/
│   │   ├── types/
│   │   └── utils/
│   └── package.json
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── models/
│   │   ├── controllers/
│   │   ├── routes/
│   │   ├── middleware/
│   │   ├── services/
│   │   ├── workers/
│   │   ├── queues/
│   │   ├── validators/
│   │   ├── sockets/
│   │   ├── utils/
│   │   └── app.ts
│   └── package.json
│
├── tests/
│   ├── unit/
│   ├── integration/
│   └── security/
│
├── docs/
│   ├── architecture.md
│   ├── database-schema.md
│   ├── api-documentation.md
│   └── security.md
│
├── docker-compose.yml
├── .env.example
├── .gitignore
└── README.md
```

# 14. Implementation Roadmap

The project should be developed incrementally. Every phase should produce a working and testable result.

## Phase 1 — Project Foundation

**Goal:** Establish the application architecture.

Tasks:
- Initialize Git repository.
- Set up React + TypeScript frontend.
- Set up Node.js + Express + TypeScript backend.
- Configure MongoDB.
- Create environment configuration.
- Set up centralized error handling.
- Establish frontend/backend communication.

Deliverable: Running full-stack application.

## Phase 2 — Authentication and Workspace

**Goal:** Implement secure user access.

Tasks:
- User registration.
- User login.
- Password hashing.
- Access and refresh token handling.
- Authentication middleware.
- Workspace creation.
- Workspace membership.
- Role-based access control.

Deliverable: Authenticated users can manage their own workspaces.

## Phase 3 — Monitor Management

**Goal:** Allow users to register APIs.

Tasks:
- Create monitor model.
- Implement monitor CRUD endpoints.
- Add URL and request validation.
- Implement monitor configuration.
- Build monitor management UI.
- Add pause and resume operations.

Deliverable: Users can create and manage API monitors.

## Phase 4 — Background Monitoring Engine

**Goal:** Implement automated health checks.

Tasks:
- Configure Redis.
- Set up BullMQ.
- Create monitoring worker.
- Implement scheduled jobs.
- Execute HTTP requests.
- Measure response times.
- Store check results.
- Handle timeouts and retries.
- Prevent duplicate scheduled checks.

Deliverable: APIs are monitored automatically without blocking the Express server.

## Phase 5 — Incident Management

**Goal:** Automatically detect and track failures.

Tasks:
- Define failure and recovery thresholds.
- Implement incident detection.
- Prevent duplicate active incidents.
- Store incident timelines.
- Implement automatic recovery.
- Add incident APIs and UI.

Deliverable: Failed endpoints automatically generate trackable incidents.

## Phase 6 — Analytics Dashboard

**Goal:** Make monitoring data useful.

Tasks:
- Calculate uptime percentage.
- Calculate response-time statistics.
- Calculate failure rate.
- Display monitoring history.
- Build performance charts.
- Add filtering by monitor and time range.

Deliverable: Users can understand API health through historical data.

## Phase 7 — Notifications and Real-Time Updates

**Goal:** Keep users informed.

Tasks:
- Configure email provider.
- Implement notification service.
- Send incident alerts.
- Send recovery notifications.
- Configure Socket.IO.
- Publish live monitor and incident events.

Deliverable: Users receive timely alerts and live dashboard updates.

## Phase 8 — AI Integration

**Goal:** Add intelligent incident investigation.

Tasks:
- Configure LLM provider.
- Create AI analysis service.
- Prepare incident evidence.
- Sanitize sensitive information.
- Design structured prompts.
- Validate AI responses.
- Save AI analysis.
- Display summaries and recommendations.
- Handle provider failures and retries.

Deliverable: Incidents have evidence-based AI-assisted investigation reports.

## Phase 9 — Testing and Security

**Goal:** Make the platform reliable and safe.

Tasks:
- Unit tests.
- API integration tests.
- Authentication tests.
- Workspace authorization tests.
- Worker and retry tests.
- Incident detection tests.
- AI response validation tests.
- SSRF security tests.
- Rate-limiting tests.

Deliverable: Tested application with documented security protections.

## Phase 10 — Deployment and Documentation

**Goal:** Make the project publicly demonstrable.

Tasks:
- Docker configuration.
- Production environment variables.
- Deploy frontend and backend.
- Configure production MongoDB and Redis.
- Configure background worker deployment.
- Add GitHub Actions CI.
- Publish API documentation.
- Record demo video.
- Complete project documentation.

Deliverable: Deployed application, source code, and documentation.

# 15. Testing Strategy

The following scenarios should be tested before claiming the system is production-ready.

| Test scenario | Expected behavior |
|---|---|
| Valid API returns 200 | Successful health check |
| API returns 500 | Failed health check |
| API timeout | Timeout recorded |
| Repeated failures | One active incident created |
| API recovers | Incident resolved |
| Worker restarts | Scheduled monitoring resumes |
| Duplicate jobs | No duplicate incident creation |
| Unauthorized access | Request rejected |
| User accesses another workspace | Access denied |
| URL points to localhost | Request blocked |
| URL resolves to private IP | Request blocked |
| AI provider unavailable | Monitoring continues |
| Invalid AI JSON response | Response rejected |
| Email provider fails | Notification failure handled and retried |

# 16. How This Project Helps Developers

PulseCheck AI provides more than a dashboard. It demonstrates how real backend systems can be designed to operate independently, handle failures, process background tasks, and communicate with external services.

## Technical skills demonstrated

| Engineering area | Skills demonstrated |
|---|---|
| Full-stack development | React, TypeScript, Express |
| Backend engineering | REST APIs, modular architecture |
| Database engineering | MongoDB, schema design, indexes |
| Distributed processing | Redis, BullMQ, background workers |
| Real-time systems | Socket.IO |
| AI engineering | LLM integration, structured output |
| Security engineering | SSRF prevention, authentication, RBAC |
| Testing | Unit, integration, and security tests |
| DevOps | Docker, deployment, CI |

## What you can explain in interviews

By completing this project, you should be able to answer questions such as:

1. Why should monitoring run in a background worker instead of an Express route?
2. How does BullMQ schedule recurring jobs?
3. How do you prevent duplicate incidents?
4. What happens when Redis becomes unavailable?
5. How do you calculate API uptime?
6. How do you prevent SSRF?
7. How does your application handle an unavailable LLM provider?
8. How do you validate structured AI responses?
9. How do you enforce workspace-level authorization?
10. How do you test asynchronous background processing?

These questions connect your project to practical backend engineering concepts.

# 17. Expected Project Outcomes

After completing the core implementation, PulseCheck AI should allow a user to:

- Register and log in.
- Create a workspace.
- Add API endpoints for monitoring.
- Configure monitoring intervals.
- Automatically execute scheduled health checks.
- Track API availability and response times.
- View monitoring history.
- Detect and manage incidents.
- Receive notifications.
- View AI-generated incident summaries and troubleshooting suggestions.

The advanced version can introduce historical incident retrieval, anomaly detection, team collaboration, and public status pages.

# 18. Project Scope and Priorities

The project should be delivered in three levels.

| Level | Scope | Priority |
|---|---|---|
| MVP | Authentication, monitors, workers, checks, incidents, basic dashboard | Must build |
| V2 | AI analysis, notifications, real-time updates, security testing | High priority |
| V3 | RAG, advanced anomaly detection, public status pages, team features | Future scope |

Do not sacrifice the monitoring engine, authorization, and security to add more AI features.

# 19. Future Scope

Possible future improvements include:

- AI-powered historical incident search using RAG.
- Similar incident recommendations.
- Statistical and ML-based anomaly detection.
- Multi-region monitoring.
- Service dependency graphs.
- Custom incident escalation policies.
- Slack and Discord notifications.
- Public status pages.
- Team collaboration and audit logs.

# 20. Getting Started

## Prerequisites

- Node.js
- npm
- MongoDB
- Redis
- Git
- An LLM API key for AI functionality

## Installation

Clone the repository:

```bash
git clone https://github.com/YOUR_USERNAME/pulsecheck-ai.git

cd pulsecheck-ai
```

Install frontend dependencies:

```bash
cd client
npm install
```

Install backend dependencies:

```bash
cd ../server
npm install
```

Configure environment variables using the provided `.env.example` files.

Start the development services and run the backend, frontend, and worker using the project scripts.

Detailed setup instructions will be added as implementation progresses.

# 21. Project Philosophy

PulseCheck AI follows three engineering principles:

1. **Reliability First:** Monitoring must continue even when AI or notification services fail.
2. **Evidence Before AI:** AI analysis should be based on real monitoring records, not fabricated assumptions.
3. **Security by Design:** User-configured endpoints, workspace data, and credentials must be protected.

---

## Final Goal

PulseCheck AI aims to make API monitoring and incident investigation easier for developers by combining reliable backend engineering with practical AI capabilities.

It is designed as a learning and engineering project demonstrating full-stack development, asynchronous processing, system design, security, observability, and AI integration.
