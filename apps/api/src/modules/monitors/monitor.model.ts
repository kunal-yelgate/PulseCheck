
import mongoose, { Schema, model } from "mongoose";

export type MonitorMethod =
  | "GET"
  | "POST"
  | "PUT"
  | "PATCH"
  | "DELETE"
  | "HEAD";

export type MonitorStatus =
  | "pending"
  | "up"
  | "down"
  | "paused";

export interface IMonitor {
  workspaceId: mongoose.Types.ObjectId;
  name: string;
  url: string;
  method: MonitorMethod;
  intervalSeconds: number;
  timeoutMs: number;
  expectedStatusCodes: number[];
  status: MonitorStatus;
  isActive: boolean;
  lastCheckedAt?: Date;
  lastStatusChangedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const monitorSchema = new Schema<IMonitor>(
  {
    workspaceId: {
      type: Schema.Types.ObjectId,
      ref: "Workspace",
      required: true,
      index: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },

    url: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2048,
      validate: {
        validator: (value: string) => {
          try {
            const parsedUrl = new URL(value);

            return (
              parsedUrl.protocol === "http:" ||
              parsedUrl.protocol === "https:"
            );
          } catch {
            return false;
          }
        },
        message: "Monitor URL must be a valid HTTP or HTTPS URL",
      },
    },

    method: {
      type: String,
      enum: ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"],
      default: "GET",
      required: true,
    },

    intervalSeconds: {
      type: Number,
      min: 30,
      max: 86400,
      default: 60,
      required: true,
    },

    timeoutMs: {
      type: Number,
      min: 1000,
      max: 60000,
      default: 10000,
      required: true,
    },

    expectedStatusCodes: {
      type: [Number],
      default: [200],
      validate: {
        validator: (codes: number[]) =>
          codes.length > 0 &&
          codes.every(
            (code) =>
              Number.isInteger(code) &&
              code >= 100 &&
              code <= 599
          ),
        message: "Expected status codes must be valid HTTP status codes",
      },
    },

    status: {
      type: String,
      enum: ["pending", "up", "down", "paused"],
      default: "pending",
      required: true,
    },

    isActive: {
      type: Boolean,
      default: true,
      required: true,
    },

    lastCheckedAt: {
      type: Date,
      default: null,
    },

    lastStatusChangedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Efficiently find active monitors belonging to a workspace.
monitorSchema.index({
  workspaceId: 1,
  isActive: 1,
});

// Efficiently find monitors by operational status.
monitorSchema.index({
  workspaceId: 1,
  status: 1,
});

export const Monitor =
  mongoose.models.Monitor ||
  model<IMonitor>("Monitor", monitorSchema);
