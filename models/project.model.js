import mongoose, { Schema } from "mongoose";

// ─── Project — portfolio ka ek project card ───

const ProjectSchema = new Schema(
  {
    divider: { type: String, default: "" },
    badge: { type: String, default: "" },
    badgeIcon: { type: String, default: "" },
    icon: { type: String, default: "" },
    title: { type: String, required: [true, "Project title is required"], trim: true, minlength: [1, "Project title is required"] },
    subtitle: { type: String, default: "" },
    description: { type: String, required: [true, "Project description is required"], trim: true, minlength: [1, "Project description is required"] },
    links: {
      type: Schema.Types.Mixed,
      default: [],
      validate: [
        { validator: Array.isArray, message: "Links must be a list" },
        { validator: (v) => !Array.isArray(v) || v.every((l) => l && String(l.label ?? "").trim() && String(l.href ?? "").trim()), message: "Every link needs a label and URL" },
      ],
    },
    tags: {
      type: Schema.Types.Mixed,
      default: [],
      validate: [
        { validator: Array.isArray, message: "Tags must be a list" },
        { validator: (v) => !Array.isArray(v) || v.every((t) => t && String(t.label ?? "").trim()), message: "Every tag needs a label" },
      ],
    },
    images: { type: Schema.Types.Mixed, default: [], validate: { validator: Array.isArray, message: "Images must be a list" } },
    visible: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true, toJSON: { virtuals: true }, virtuals: { id: { get() { return String(this._id); } } } }
);

export const ProjectModel =
  mongoose.models.Project || mongoose.model("Project", ProjectSchema);
