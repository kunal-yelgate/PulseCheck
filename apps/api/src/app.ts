import express from "express";
import cors from "cors";
import helmet from "helmet";
import { httpLogger } from "./middleware/http-logger.js";
import { env } from "./config/env.js";
import { isDatabaseConnected } from "./config/database.js";

const app = express();

app.use(helmet());

app.use(
  cors({
    origin: env.CLIENT_URL,
    credentials: true,
  })
);

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

app.use(httpLogger);

app.get("/api/v1/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "PulseCheck API is running",
    data: {
      service: "api",
      status: "healthy",
      timestamp: new Date().toISOString(),
    },
  });
});

import { isDatabaseConnected } from "./config/database.js";

// Liveness: Is the API process running?
app.get("/api/v1/health/live", (_req, res) => {
  res.status(200).json({
    success: true,
    status: "alive",
    service: "api",
  });
});

// Readiness: Is the database available?
const readinessCheck = (_req: express.Request, res: express.Response) => {
  const databaseReady = isDatabaseConnected();

  res.status(databaseReady ? 200 : 503).json({
    success: databaseReady,
    status: databaseReady ? "ready" : "not_ready",
    dependencies: {
      mongodb: databaseReady ? "connected" : "disconnected",
    },
    timestamp: new Date().toISOString(),
  });
};

app.get("/api/v1/health", readinessCheck);
app.get("/api/v1/health/ready", readinessCheck);

export default app;