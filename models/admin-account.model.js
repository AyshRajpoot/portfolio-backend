import mongoose, { Schema } from "mongoose";

// ─── AdminAccount — single admin identity (email + hashed password + hashed access token) ───
// Plain-text credentials are never stored. `passwordHash` / `tokenHash` are scrypt strings.

const AdminAccountSchema = new Schema(
  {
    _id: { type: String, default: "main" },
    email: { type: String, required: true, lowercase: true, trim: true, index: true },
    passwordHash: { type: String, required: true },
    tokenHash: { type: String, required: true },
    tokenHint: { type: String, default: "" },
    tokenVersion: { type: Number, default: 1 },
    isActive: { type: Boolean, default: true },
    failedAttempts: { type: Number, default: 0 },
    lockedUntil: { type: Date, default: null },
    lastLoginAt: { type: Date, default: null },
    lastLoginIp: { type: String, default: "" },
    passwordUpdatedAt: { type: Date, default: null },
    tokenUpdatedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export const AdminAccountModel =
  mongoose.models.AdminAccount || mongoose.model("AdminAccount", AdminAccountSchema);
