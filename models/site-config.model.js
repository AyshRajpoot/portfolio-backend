import mongoose, { Schema } from "mongoose";
import { validateSiteSection } from "../services/validation.service.js";

// ─── SiteConfig — single document holding global site JSON + admin settings ───

const VALIDATED_SECTIONS = [
  "seo", "navbar", "hero", "projectsHead", "skillsHead", "about", "contact", "footer",
];

/** Data field ke andar har required section ki validation (controller ke saath double safety). */
function siteDataError(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return "Site data must be an object";
  for (const key of VALIDATED_SECTIONS) {
    if (value[key] === undefined) continue;
    const error = validateSiteSection(key, value[key]);
    if (error) return `${key}: ${error}`;
  }
  return null;
}

const SiteConfigSchema = new Schema(
  {
    _id: { type: String, default: "main" },
    // poora site content (theme, navbar, hero, about, contact, footer, seo) — flexible JSON
    data: {
      type: Schema.Types.Mixed,
      required: [true, "Site data is required"],
      validate: {
        validator: (value) => !siteDataError(value),
        message: (props) => siteDataError(props.value) || "Invalid site data",
      },
    },
    // admin panel ka apna theme (legacy — ab admin UI config.theme.acc se chalta hai)
    adminTheme: {
      accent: { type: String, default: "#7c5cff" },
      accentDark: { type: String, default: "#6244e0" },
      preset: { type: String, default: "Violet" },
    },
    // SMTP mail configuration (admin panel > Settings se manage hoti hai)
    smtp: {
      host: { type: String, default: "" },
      port: { type: Number, default: 587 },
      secure: { type: Boolean, default: false },
      user: { type: String, default: "" },
      pass: { type: String, default: "" },
      fromName: { type: String, default: "" },
      fromEmail: { type: String, default: "" },
      notifyEmail: { type: String, default: "" },
    },
    cloudinary: {
      cloudName: { type: String, default: "" },
      apiKey: { type: String, default: "" },
      apiSecret: { type: String, default: "" },
    },
  },
  { timestamps: true }
);

export const SiteConfigModel =
  mongoose.models.SiteConfig || mongoose.model("SiteConfig", SiteConfigSchema);
