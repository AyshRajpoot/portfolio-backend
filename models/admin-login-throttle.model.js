import mongoose, { Schema } from "mongoose";

// Persistent per-IP login throttling. This is stored in MongoDB because a
// serverless function's in-memory state is not shared between Vercel instances.
const AdminLoginThrottleSchema = new Schema(
  {
    ip: { type: String, required: true, unique: true, index: true },
    failures: { type: Number, default: 0 },
    lockLevel: { type: Number, default: 0 },
    lockedUntil: { type: Date, default: null },
    updatedAt: { type: Date, default: Date.now },
  },
  { versionKey: false }
);

export const AdminLoginThrottleModel =
  mongoose.models.AdminLoginThrottle ||
  mongoose.model("AdminLoginThrottle", AdminLoginThrottleSchema);
