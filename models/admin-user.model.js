import mongoose, { Schema } from "mongoose";

// ─── AdminUser — single admin account (password hashed) ───

const AdminUserSchema = new Schema(
  {
    _id: { type: String, default: "main" },
    username: { type: String, required: [true, "Admin username is required"], trim: true, default: "ayesha" },
    email: {
      type: String,
      required: [true, "Admin email is required"],
      trim: true,
      lowercase: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Valid admin email is required"],
      default: "",
    },
    password: { type: String, required: [true, "Admin password is required"] }, // scrypt (legacy sha256 supported)
    twoFactorEnabled: { type: Boolean, default: false },
    twoFactorSecret: { type: String, default: "" },
    twoFactorPendingSecret: { type: String, default: "" },
  },
  { timestamps: true }
);

export const AdminUserModel =
  mongoose.models.AdminUser || mongoose.model("AdminUser", AdminUserSchema);
