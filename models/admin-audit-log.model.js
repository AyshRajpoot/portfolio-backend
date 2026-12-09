import mongoose, { Schema } from "mongoose";

// ─── AdminAuditLog — security trail for login and credential changes ───
// Rows auto-delete after 180 days so the collection does not grow forever.

const AdminAuditLogSchema = new Schema(
  {
    action: { type: String, required: true, index: true },
    adminId: { type: String, default: "main", index: true },
    ip: { type: String, default: "" },
    userAgent: { type: String, default: "" },
    meta: { type: Schema.Types.Mixed, default: {} },
    createdAt: { type: Date, default: Date.now, expires: 60 * 60 * 24 * 180 },
  },
  { versionKey: false }
);

export const AdminAuditLogModel =
  mongoose.models.AdminAuditLog || mongoose.model("AdminAuditLog", AdminAuditLogSchema);
