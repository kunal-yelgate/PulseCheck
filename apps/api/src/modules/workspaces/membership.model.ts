
import mongoose, { Schema, model } from "mongoose";

export type WorkspaceRole = "owner" | "admin" | "member";

export interface IWorkspaceMembership {
  userId: mongoose.Types.ObjectId;
  workspaceId: mongoose.Types.ObjectId;
  role: WorkspaceRole;
  createdAt: Date;
  updatedAt: Date;
}

const membershipSchema = new Schema<IWorkspaceMembership>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    workspaceId: {
      type: Schema.Types.ObjectId,
      ref: "Workspace",
      required: true,
    },

    role: {
      type: String,
      enum: ["owner", "admin", "member"],
      default: "member",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// A user can only have one membership in a workspace.
membershipSchema.index(
  { userId: 1, workspaceId: 1 },
  { unique: true }
);

// Helps retrieve workspace members by role.
membershipSchema.index({ workspaceId: 1, role: 1 });

export const WorkspaceMembership =
  mongoose.models.WorkspaceMembership ||
  model<IWorkspaceMembership>(
    "WorkspaceMembership",
    membershipSchema
  );
