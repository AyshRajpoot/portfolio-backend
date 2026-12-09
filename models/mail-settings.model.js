import mongoose, { Schema } from "mongoose";

// ─── MailSettings — SMTP credentials (password encrypted at rest) ───

const MailSettingsSchema = new Schema(
  {
    _id: { type: String, default: "main" },
    host: { type: String, default: "" },
    port: { type: Number, default: 587 },
    secure: { type: Boolean, default: false },
    user: { type: String, default: "" },
    passwordEnc: { type: String, default: "" },
    fromName: { type: String, default: "" },
    fromEmail: { type: String, default: "" },
    notifyEmail: { type: String, default: "" },
    updatedBy: { type: String, default: "system" },
  },
  { timestamps: true }
);

export const MailSettingsModel =
  mongoose.models.MailSettings || mongoose.model("MailSettings", MailSettingsSchema);
