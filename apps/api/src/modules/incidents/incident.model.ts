
import mongoose, { Schema, model } from "mongoose";

export type IncidentStatus =
  | "open"
  | "acknowledged"
  | "resolved";

export type IncidentSeverity =
  | "low"
  | "medium"
  | "high"
  | "critical";

export interface IIncident {
  workspaceId: mongoose.Types.ObjectId;
  monitorId: mongoose.Types.ObjectId;
  status: IncidentStatus;
  severity: IncidentSeverity;
  title: string;
  description?: string;
  startedAt: Date;
  acknowledgedAt?: Date;
  acknowledgedBy?: mongoose.Types.ObjectId;
  resolvedAt?: Date;
  durationSeconds?: number;
  createdAt: Date;
  updatedAt: Date;
}

const incidentSchema = new Schema<IIncident>(
  {
    workspaceId: {
      type: Schema.Types.ObjectId,
      ref: "Workspace",
      required: true,
    },

    monitorId: {
      type: Schema.Types.ObjectId,
      ref: "Monitor",
      required: true,
    },

    status: {
      type: String,
      enum: ["open", "acknowledged", "resolved"],
      default: "open",
      required: true,
    },

    severity: {
      type: String,
      enum: ["low", "medium", "high", "critical"],
      default: "medium",
      required: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 2000,
    },

    startedAt: {
      type: Date,
      required: true,
      default: Date.now,
    },

    acknowledgedAt: {
      type: Date,
    },

    acknowledgedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },

    resolvedAt: {
      type: Date,
    },

    durationSeconds: {
      type: Number,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Retrieve incidents for a workspace, newest first.
incidentSchema.index({
  workspaceId: 1,
  startedAt: -1,
});

// Retrieve incident history for a monitor.
incidentSchema.index({
  monitorId: 1,
  startedAt: -1,
});

// Quickly find unresolved incidents for a workspace.
incidentSchema.index(
  { workspaceId: 1, monitorId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: { $in: ["open", "acknowledged"] },
    },
  }
);

export const Incident =
  mongoose.models.Incident ||
  model<IIncident>("Incident", incidentSchema);
