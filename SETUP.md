# PulseCheck Setup Guide

This guide covers local development setup on Windows PowerShell, WSL, macOS, and Linux.

For project concepts and contribution workflow, see [ONBOARDING.md](ONBOARDING.md). For the system design, see [ARCHITECTURE.md](ARCHITECTURE.md).

## 1. Requirements

Install:

- Node.js LTS.
- npm (bundled with Node.js).
- Git.
- A MongoDB Atlas account or another reachable MongoDB instance.

Redis and Docker are not required for the current API foundation. Redis will be needed when the BullMQ worker is introduced.

Check your versions:

```bash
node --version
npm --version
git --version
```

## 2. Clone the repository

```bash
git clone https://github.com/kunal-yelgate/PulseCheck.git
cd PulseCheck
```

## 3. Install dependencies

Run at the repository root:

```bash
npm install
```

The root package uses npm workspaces for `apps/*` and `packages/*`. Install from the root so npm can manage the workspace dependency graph and lockfile.

## 4. Configure MongoDB

The API currently requires `MONGODB_URI` at startup.

### Option A: MongoDB Atlas

1. Create a MongoDB Atlas project and cluster.
2. Create a database user with the minimum permissions needed for the application database.
3. Add your current public IP address to the Atlas network access list.
4. In Atlas, choose **Connect → Drivers** and copy the Node.js connection string.
5. Use `pulsecheck` as the database name in the URI.

Create the API environment file at `apps/api/.env`.

**PowerShell**
```powershell
Copy-Item .env.example apps/api/.env
```

**Bash (WSL/macOS/Linux)**
```bash
cp .env.example apps/api/.env
```

Edit `apps/api/.env` and set the URI:

```env
MONGODB_URI=mongodb+srv://<DB_USERNAME>:<URL_ENCODED_PASSWORD>@<CLUSTER_HOST>/pulsecheck?retryWrites=true&w=majority
```

Replace the placeholders with your own Atlas values. URL-encode special characters in the database password. Do not share the real URI or commit the file.

### Option B: Existing local MongoDB

If MongoDB is already running locally and accepts the configured credentials, set `MONGODB_URI` to the corresponding local connection string. The sample value in the root `.env.example` is only an example; it does not create a database or user for you.

## 5. API environment variables

The API environment schema currently defines:

| Variable | Default / requirement | Description |
|---|---|---|
| `NODE_ENV` | `development` | Runtime mode |
| `PORT` | `4000` | API listen port |
| `CLIENT_URL` | `http://localhost:3000` | Allowed browser origin |
| `LOG_LEVEL` | `info` | Pino log level |
| `MONGODB_URI` | Required | MongoDB connection string |

Example:

```env
NODE_ENV=development
PORT=4000
CLIENT_URL=http://localhost:3000
LOG_LEVEL=info
MONGODB_URI=mongodb+srv://<DB_USERNAME>:<URL_ENCODED_PASSWORD>@<CLUSTER_HOST>/pulsecheck?retryWrites=true&w=majority
```

The API uses dotenv configuration loading. Run the workspace script and confirm that the process loads the environment file. If the startup message says `MONGODB_URI is required`, check the file location, variable spelling, and command working directory.

## 6. Start the backend

From the repository root:

```bash
npm run dev --workspace=@pulsecheck/api
```

The development script uses `tsx watch` to run `apps/api/src/server.ts`.

Expected behavior:
- Environment configuration is validated.
- The API attempts to connect to MongoDB.
- The HTTP server starts on the configured port after database connection succeeds.
- Pino logs startup and HTTP request information.

If port 4000 is already in use, stop the previous API process or change `PORT` in `apps/api/.env`.

## 7. Test backend endpoints

Open a second terminal.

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

Expected semantics:
- `/api/v1/health`: basic API health response.
- `/api/v1/health/live`: liveness; confirms the process responds.
- `/api/v1/health/ready`: readiness; returns success when MongoDB is connected and service unavailable when it is not.

The exact response shape is defined by the current Express route handlers. If an endpoint returns `Cannot GET`, check that the route is registered in `apps/api/src/app.ts`, restart the API process, and ensure you are testing the expected port.

## 8. Start the frontend

In another terminal, from the repository root:

```bash
npm run dev:web
```

Open http://localhost:3000.

The frontend workspace is `apps/web` and uses Next.js App Router. The current repository has a starter page and layout; a complete monitoring dashboard is still planned.

## 9. Run checks

### API type-check

```bash
npm run typecheck --workspace=@pulsecheck/api
```

### API build

```bash
npm run build --workspace=@pulsecheck/api
```

### Frontend lint

```bash
npm run lint:web
```

### Frontend production build

```bash
npm run build:web
```

Run checks after changing the relevant workspace. Do not report a check as passing unless the command completes successfully.

## 10. Common problems

### API says `MONGODB_URI is required`

- Confirm the file exists at `apps/api/.env`.
- Confirm the variable is spelled exactly `MONGODB_URI`.
- Confirm you start the API using the npm workspace command from the repository root.
- Do not put quotes around a URI unless required by your shell/file format.

### MongoDB authentication fails

- Confirm the Atlas database username and password, not your Atlas website login.
- URL-encode special characters in the password.
- Confirm the database user has access to the intended database.

### Atlas rejects the connection

- Add the current public IP address to Atlas Network Access.
- Confirm the cluster is running.
- Check the URI hostname and database name.
- Check local network/DNS restrictions.

### Port 4000 is already in use

Stop the existing server with Ctrl+C in its terminal, or identify and stop the process that owns port 4000. Do not start multiple API instances unintentionally.

### `Cannot GET /api/v1/health/ready`

- Confirm the request uses the correct port.
- Confirm `app.ts` registers `/api/v1/health/ready`.
- Restart the API process after editing the route.
- Check the server terminal for TypeScript/runtime errors. A 404 means the running Express application did not match the requested route; it does not by itself prove a MongoDB failure.

### Frontend cannot reach the API

- Confirm the API is running.
- Confirm the API port and frontend API base URL configuration.
- Confirm CORS `CLIENT_URL` matches the frontend origin.
- Check browser developer tools and the API logs for the actual error.

## 11. Environment and secret safety

- Keep real configuration in `apps/api/.env`.
- Never commit `.env`, database passwords, JWT signing secrets, or provider API keys.
- Never expose server-only secrets through Next.js public environment variables.
- Rotate a credential immediately if it is accidentally committed or shared.
- Use least-privilege database users and restrict Atlas network access where practical.

## 12. Current limitations

The following capabilities are not yet part of the working local setup:

- User registration/login and workspace authorization.
- Monitor CRUD and scheduled endpoint checks.
- Redis/BullMQ and a separate worker process.
- Incident lifecycle and analytics.
- Email and Socket.IO notifications.
- AI-assisted incident analysis.
- Full automated unit, integration, and security test coverage.

Follow the project [README](README.md) and [implementation log](docs/IMPLEMENT_LOGS.MD) for the current progress.