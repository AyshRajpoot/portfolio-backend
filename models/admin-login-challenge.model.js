import mongoose, { Schema } from "mongoose";

const AdminLoginChallengeSchema = new Schema(
  {
    tokenHash: { type: String, required: true, unique: true, index: true },
    adminId: { type: String, required: true },
    ip: { type: String, default: "" },
    attempts: { type: Number, default: 0 },
    expiresAt: { type: Date, required: true, expires: 0 },
  },
  { timestamps: true }
);

export const AdminLoginChallengeModel = mongoose.models.AdminLoginChallenge
  || mongoose.model("AdminLoginChallenge", AdminLoginChallengeSchema);
