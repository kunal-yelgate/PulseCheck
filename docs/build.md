# PulseCheck — Build, CI/CD & Deployment

## 1. Recommended repository layout

~~~text
pulsecheck/
├── apps/
│   ├── web/                 # React + TypeScript
│   └── server/              # Express API + worker entrypoints
├── packages/
│   ├── shared/              # stable contracts/types only
│   └── config/              # shared tooling config if useful
├── docs/
├── infra/
│   ├── docker/
│   └── deployment/
├── .github/workflows/
├── docker-compose.yml
├── .env.example
├── package.json
└── README.md
~~~

If the repository already has a different structure, inspect it before moving files. Do not mass-restructure without a separate migration plan.

## 2. Prerequisites
Pinned Node.js LTS, one pinned package manager, Docker Engine/Desktop with Compose, Git. AI/email credentials are optional for those integrations.

## 3. Environment configuration
Maintain root .env.example with names and safe placeholders. Validate configuration at startup with Zod and fail fast when required values are missing.

~~~dotenv
NODE_ENV=development
WEB_PORT=5173
API_PORT=4000
WEB_ORIGIN=http://localhost:5173
API_PUBLIC_URL=http://localhost:4000
MONGODB_URI=mongodb://mongo:27017/pulsecheck
REDIS_URL=redis://redis:6379
ACCESS_TOKEN_SECRET=replace-with-long-random-secret
ACCESS_TOKEN_TTL=15m
REFRESH_TOKEN_SECRET=replace-with-long-random-secret
REFRESH_TOKEN_TTL=7d
AI_PROVIDER=
AI_API_KEY=
AI_MODEL=
EMAIL_PROVIDER=
EMAIL_API_KEY=
EMAIL_FROM=
LOG_LEVEL=debug
HEALTH_CHECK_MAX_RESPONSE_BYTES=65536
~~~

Never commit real secrets. Use separate development/staging/production credentials and a deployment secret manager. Do not reuse token secrets across environments.

## 4. Command contract
Implement and document scripts equivalent to:

~~~bash
npm install
npm run dev
npm run dev:web
npm run dev:api
npm run dev:worker
npm run lint
npm run typecheck
npm run test
npm run test:unit
npm run test:integration
npm run build
~~~

Use Docker Compose for MongoDB and Redis. Support host-run app processes for fast development and full containerized mode for parity testing.

## 5. Docker requirements
Provide multi-stage Dockerfiles for web/server, non-root runtime users, pinned base images, lockfile installs, production runtime dependencies, health checks, graceful SIGTERM handling and .dockerignore. Never bake secrets into images.

Compose development services: web, api, worker, mongo, redis. Use named volumes and container DNS service names. Do not expose databases publicly. Compose is suitable for development/small single-host use, not a substitute for managed HA infrastructure.

## 6. GitHub Actions CI
On pull requests and pushes to main:
1. Checkout.
2. Setup pinned Node version and dependency cache.
3. Install with lockfile enforcement (npm ci).
4. Lint and typecheck.
5. Run unit tests.
6. Run integration tests with ephemeral MongoDB and Redis services/test containers.
7. Build web and server.
8. Build Docker images; publish only from trusted main/tag workflows.
9. Optionally run dependency and secret scanning.

Require checks in branch protection. Use least-privilege workflow permissions, pin third-party actions to reviewed versions/SHAs, and never expose deployment secrets to untrusted fork PRs.

## 7. CD flow
Merge to main -> CI passes -> deploy staging -> compatible migration -> deploy API and worker -> deploy web -> smoke tests -> promote the same immutable image digest to production after approval -> post-deploy health checks. Roll back to previous image digest if smoke tests fail.

Use expand/contract migrations: add compatible schema/index changes, deploy code supporting both versions, backfill, then remove old fields in a later release. Never auto-run destructive migrations.

## 8. Deployment topology
- Web: static hosting or container service.
- API: persistent Node container/service.
- Worker: separate persistent service using same server image with worker command.
- MongoDB: managed service with automated backups.
- Redis: managed service with suitable persistence/availability.
- TLS termination and domain routing at hosting platform/reverse proxy.

API and worker scale independently. Do not run persistent queue consumers as short-lived serverless functions.

## 9. Production checklist
TLS and secure cookies; CORS allowlist; runtime secrets; database backup and restore test; Redis recovery plan; egress firewall for monitor worker; resource/concurrency limits; log aggregation/error monitoring; liveness/readiness probes; worker heartbeat and queue backlog alerts; check retention/index review; rollback and incident response runbooks.

If self-hosting, use a maintained reverse proxy such as Caddy or Nginx. Never expose MongoDB or Redis publicly. Network egress policy must block internal/private destinations even if application URL validation is bypassed.

## 10. Release management
Use semantic versioning for public releases. Tag releases and record image digests. Keep env examples/docs synchronized. Each release records migration, smoke-test and rollback notes.
