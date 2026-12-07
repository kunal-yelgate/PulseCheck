
import mongoose from "mongoose";
import { logger } from "../utils/logger.js";

mongoose.connection.on("connected", () => {
  logger.info("MongoDB connected");
});

mongoose.connection.on("disconnected", () => {
  logger.warn("MongoDB disconnected");
});

mongoose.connection.on("error", (error) => {
  logger.error({ err: error }, "MongoDB connection error");
});

export const connectDatabase = async (
  uri: string
): Promise<void> => {
  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 5000,
  });

  logger.info(
    {
      database: mongoose.connection.name,
      host: mongoose.connection.host,
    },
    "Database connection established"
  );
};

export const disconnectDatabase = async (): Promise<void> => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    logger.info("MongoDB connection closed");
  }
};

export const isDatabaseConnected = (): boolean => {
  return mongoose.connection.readyState === 1;
};
