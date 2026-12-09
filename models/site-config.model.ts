import mongoose, { Schema } from "mongoose";

// ─── SiteConfig — single document holding global site JSON + admin settings ───

const SiteConfigSchema = new Schema(
  {
    _id: { type: String, default: "main" },
    // poora site content (theme, navbar, hero, about, contact, footer, seo) — flexible JSON
    data: { type: Schema.Types.Mixed, required: true },
    // admin panel ka apna theme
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
  },
  { timestamps: true }
);

export const SiteConfigModel =
  mongoose.models.SiteConfig || mongoose.model("SiteConfig", SiteConfigSchema);
