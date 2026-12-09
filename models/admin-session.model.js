import mongoose, { Schema } from "mongoose";

// ─── AdminSession — server-side session store for httpOnly cookies / Bearer tokens ───
// Only the SHA-256 hash of the random session token is stored. MongoDB TTL removes expired rows.

const AdminSessionSchema = new Schema(
  {
    tokenHash: { type: String, required: true, unique: true, index: true },
    adminId: { type: String, required: true, index: true },
    expiresAt: { type: Date, required: true, expires: 0 },
    ip: { type: String, default: "" },
    userAgent: { type: String, default: "" },
    lastSeenAt: { type: Date, default: null },
    revokedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export const AdminSessionModel =
  mongoose.models.AdminSession || mongoose.model("AdminSession", AdminSessionSchema);
