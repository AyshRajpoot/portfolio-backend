import mongoose, { Schema } from "mongoose";

// ─── Project — portfolio ka ek project card ───

const ProjectSchema = new Schema(
  {
    divider: { type: String, default: "" },
    badge: { type: String, default: "" },
    badgeIcon: { type: String, default: "" },
    icon: { type: String, default: "" },
    title: { type: String, required: true },
    subtitle: { type: String, default: "" },
    description: { type: String, default: "" },
    links: { type: Schema.Types.Mixed, default: [] },   // {label, href, icon}[]
    tags: { type: Schema.Types.Mixed, default: [] },    // {icon, label}[]
    images: { type: Schema.Types.Mixed, default: [] },  // {url, caption}[]
    order: { type: Number, default: 0 },
  },
  { timestamps: true, toJSON: { virtuals: true }, virtuals: { id: { get() { return String(this._id); } } } }
);

export const ProjectModel =
  mongoose.models.Project || mongoose.model("Project", ProjectSchema);
