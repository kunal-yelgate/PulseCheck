
import { env } from "./config/env.js";
import {
  connectDatabase,
  disconnectDatabase,
} from "./config/database.js";
import { logger } from "./utils/logger.js";
import app from "./app.js";

const startServer = async (): Promise<void> => {
  try {
    // 1. Connect to MongoDB first
    await connectDatabase(env.MONGODB_URI);

    // 2. Start HTTP server after successful DB connection
    const server = app.listen(env.PORT);

    server.on("listening", () => {
      logger.info(
        `PulseCheck API running on http://localhost:${env.PORT}`
      );
    });

    server.on("error", async (error) => {
      logger.fatal({ err: error }, "HTTP server failed");

      try {
        await disconnectDatabase();
      } catch (disconnectError) {
        logger.error(
          { err: disconnectError },
          "Failed to close database connection"
        );
      }

      process.exitCode = 1;
    });

    // 3. Graceful shutdown
    let isShuttingDown = false;

    const shutdown = (signal: string): void => {
      if (isShuttingDown) return;

      isShuttingDown = true;
      logger.info({ signal }, "Shutting down API server");

      server.close(async (error) => {
        if (error) {
          logger.error({ err: error }, "HTTP server shutdown failed");
          process.exitCode = 1;
        }

        try {
          await disconnectDatabase();
        } catch (disconnectError) {
          logger.error(
            { err: disconnectError },
            "Database shutdown failed"
          );
          process.exitCode = 1;
        }
      });
    };

    process.once("SIGINT", () => shutdown("SIGINT"));
    process.once("SIGTERM", () => shutdown("SIGTERM"));
  } catch (error) {
    logger.fatal({ err: error }, "Application startup failed");

    try {
      await disconnectDatabase();
    } catch (disconnectError) {
      logger.error(
        { err: disconnectError },
        "Database cleanup failed"
      );
    }

    process.exitCode = 1;
  }
};

void startServer();
