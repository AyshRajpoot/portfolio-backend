import mongoose, { Schema } from "mongoose";

// ─── CloudinarySettings — media service credentials (API secret encrypted at rest) ───

const CloudinarySettingsSchema = new Schema(
  {
    _id: { type: String, default: "main" },
    cloudName: { type: String, default: "" },
    apiKey: { type: String, default: "" },
    apiSecretEnc: { type: String, default: "" },
    updatedBy: { type: String, default: "system" },
  },
  { timestamps: true }
);

export const CloudinarySettingsModel =
  mongoose.models.CloudinarySettings ||
  mongoose.model("CloudinarySettings", CloudinarySettingsSchema);
