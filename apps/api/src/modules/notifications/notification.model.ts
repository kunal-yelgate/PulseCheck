
import mongoose, { Schema, model } from "mongoose";

export type NotificationChannel = "email";

export type NotificationEvent =
  | "incident_opened"
  | "incident_acknowledged"
  | "incident_resolved";

export type NotificationStatus =
  | "pending"
  | "sent"
  | "failed";

export interface INotification {
  workspaceId: mongoose.Types.ObjectId;
  incidentId: mongoose.Types.ObjectId;
  recipientUserId: mongoose.Types.ObjectId;
  channel: NotificationChannel;
  event: NotificationEvent;
  recipient: string;
  status: NotificationStatus;
  attempts: number;
  lastAttemptAt?: Date;
  sentAt?: Date;
  failureReason?: string;
  createdAt: Date;
  updatedAt: Date;
}

const notificationSchema = new Schema<INotification>(
  {
    workspaceId: {
      type: Schema.Types.ObjectId,
      ref: "Workspace",
      required: true,
    },

    incidentId: {
      type: Schema.Types.ObjectId,
      ref: "Incident",
      required: true,
    },

    recipientUserId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    channel: {
      type: String,
      enum: ["email"],
      default: "email",
      required: true,
    },

    event: {
      type: String,
      enum: [
        "incident_opened",
        "incident_acknowledged",
        "incident_resolved",
      ],
      required: true,
    },

    recipient: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 254,
    },

    status: {
      type: String,
      enum: ["pending", "sent", "failed"],
      default: "pending",
      required: true,
    },

    attempts: {
      type: Number,
      min: 0,
      default: 0,
      required: true,
    },

    lastAttemptAt: Date,

    sentAt: Date,

    failureReason: {
      type: String,
      maxlength: 1000,
    },
  },
  {
    timestamps: true,
  }
);

// Retrieve notifications for a workspace.
notificationSchema.index({
  workspaceId: 1,
  createdAt: -1,
});

// Retrieve pending notifications for processing.
notificationSchema.index({
  status: 1,
  createdAt: 1,
});

notificationSchema.index(
  {
    incidentId: 1,
    recipientUserId: 1,
    channel: 1,
    event: 1,
  },
  {
    unique: true,
  }
);

export const Notification =
  mongoose.models.Notification ||
  model<INotification>("Notification", notificationSchema);
