import mongoose, { Schema } from "mongoose";

// ─── AdminUser — single admin account (password hashed) ───

const AdminUserSchema = new Schema(
  {
    _id: { type: String, default: "main" },
    username: { type: String, default: "ayesha" },
    password: { type: String, required: true }, // sha256 hex
  },
  { timestamps: true }
);

export const AdminUserModel =
  mongoose.models.AdminUser || mongoose.model("AdminUser", AdminUserSchema);
