import test from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";

import { User } from "../src/modules/users/user.model.js";
import { Workspace } from "../src/modules/workspaces/workspace.model.js";
import { WorkspaceMembership } from "../src/modules/workspaces/membership.model.js";
import { Monitor } from "../src/modules/monitors/monitor.model.js";
import { MonitorCheck } from "../src/modules/monitors/monitor-check.model.js";
import { Incident } from "../src/modules/incidents/incident.model.js";
import { Notification } from "../src/modules/notifications/notification.model.js";

const userId = new mongoose.Types.ObjectId();
const workspaceId = new mongoose.Types.ObjectId();
const monitorId = new mongoose.Types.ObjectId();
const incidentId = new mongoose.Types.ObjectId();

test("User accepts valid data and rejects missing required fields", async () => {
  const user = new User({
    name: "Test User",
    email: "test@example.com",
    passwordHash: "hashed-password",
  });

  await assert.doesNotReject(() => user.validate());

  const invalidUser = new User({ email: "test@example.com" });
  await assert.rejects(() => invalidUser.validate());
});

test("Workspace requires a valid slug and creator", async () => {
  const workspace = new Workspace({
    name: "Engineering",
    slug: "engineering",
    createdBy: userId,
  });

  await assert.doesNotReject(() => workspace.validate());

  const invalidWorkspace = new Workspace({
    name: "Engineering",
    slug: "Not A Valid Slug",
    createdBy: userId,
  });

  await assert.rejects(() => invalidWorkspace.validate());
});

test("Membership accepts supported roles only", async () => {
  const membership = new WorkspaceMembership({
    userId,
    workspaceId,
    role: "owner",
  });

  await assert.doesNotReject(() => membership.validate());

  const invalidMembership = new WorkspaceMembership({
    userId,
    workspaceId,
    role: "superadmin",
  });

  await assert.rejects(() => invalidMembership.validate());
});

test("Monitor accepts HTTP URLs and rejects unsupported protocols", async () => {
  const monitor = new Monitor({
    workspaceId,
    name: "Production API",
    url: "https://example.com/health",
  });

  await assert.doesNotReject(() => monitor.validate());

  const invalidMonitor = new Monitor({
    workspaceId,
    name: "Invalid Monitor",
    url: "ftp://example.com/file",
  });

  await assert.rejects(() => invalidMonitor.validate());
});

test("MonitorCheck requires a valid result and response time", async () => {
  const check = new MonitorCheck({
    monitorId,
    workspaceId,
    result: "success",
    responseTimeMs: 120,
    statusCode: 200,
  });

  await assert.doesNotReject(() => check.validate());

  const invalidCheck = new MonitorCheck({
    monitorId,
    workspaceId,
    result: "unknown",
    responseTimeMs: -10,
  });

  await assert.rejects(() => invalidCheck.validate());
});

test("Incident accepts supported lifecycle states", async () => {
  const incident = new Incident({
    workspaceId,
    monitorId,
    title: "API is unavailable",
    status: "open",
  });

  await assert.doesNotReject(() => incident.validate());

  const invalidIncident = new Incident({
    workspaceId,
    monitorId,
    title: "Invalid incident",
    status: "pending",
  });

  await assert.rejects(() => invalidIncident.validate());
});

test("Notification accepts supported event and delivery status", async () => {
  const notification = new Notification({
    workspaceId,
    incidentId,
    recipientUserId: userId,
    channel: "email",
    event: "incident_opened",
    recipient: "test@example.com",
  });

  await assert.doesNotReject(() => notification.validate());

  const invalidNotification = new Notification({
    workspaceId,
    incidentId,
    recipientUserId: userId,
    channel: "sms",
    event: "incident_opened",
    recipient: "test@example.com",
  });

  await assert.rejects(() => invalidNotification.validate());
});

test("Important unique indexes are declared", () => {
  const membershipIndexes = WorkspaceMembership.schema.indexes();
  const notificationIndexes = Notification.schema.indexes();

  assert.ok(
    membershipIndexes.some(
      ([fields, options]) =>
        fields.userId === 1 &&
        fields.workspaceId === 1 &&
        options.unique === true
    )
  );

  assert.ok(
    notificationIndexes.some(
      ([fields, options]) =>
        fields.incidentId === 1 &&
        fields.recipientUserId === 1 &&
        fields.channel === 1 &&
        fields.event === 1 &&
        options.unique === true
    )
  );
});
