
import mongoose, { Schema, model } from "mongoose";

export type MonitorCheckResult = "success" | "failure";

export interface IMonitorCheck {
  monitorId: mongoose.Types.ObjectId;
  workspaceId: mongoose.Types.ObjectId;
  checkedAt: Date;
  result: MonitorCheckResult;
  responseTimeMs: number;
  statusCode?: number;
  errorCode?: string;
  errorMessage?: string;
  createdAt: Date;
  updatedAt: Date;
}

const monitorCheckSchema = new Schema<IMonitorCheck>(
  {
    monitorId: {
      type: Schema.Types.ObjectId,
      ref: "Monitor",
      required: true,
    },

    // Denormalized to support workspace-scoped history queries.
    workspaceId: {
      type: Schema.Types.ObjectId,
      ref: "Workspace",
      required: true,
    },

    checkedAt: {
      type: Date,
      default: Date.now,
      required: true,
    },

    result: {
      type: String,
      enum: ["success", "failure"],
      required: true,
    },

    responseTimeMs: {
      type: Number,
      min: 0,
      required: true,
    },

    statusCode: {
      type: Number,
      min: 100,
      max: 599,
      validate: {
        validator: (value: number) =>
          Number.isInteger(value),
        message: "HTTP status code must be an integer",
      },
    },

    errorCode: {
      type: String,
      trim: true,
      maxlength: 100,
    },

    errorMessage: {
      type: String,
      trim: true,
      maxlength: 1000,
    },
  },
  {
    timestamps: true,
  }
);

// Retrieve a monitor's history, newest first.
monitorCheckSchema.index({
  monitorId: 1,
  checkedAt: -1,
});

// Retrieve recent checks across a workspace.
monitorCheckSchema.index({
  workspaceId: 1,
  checkedAt: -1,
});

export const MonitorCheck =
  mongoose.models.MonitorCheck ||
  model<IMonitorCheck>("MonitorCheck", monitorCheckSchema);
