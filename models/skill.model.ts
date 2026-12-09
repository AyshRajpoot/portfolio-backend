import mongoose, { Schema } from "mongoose";

// ─── SkillCategory — skills section ki ek category ───

const SkillCategorySchema = new Schema(
  {
    icon: { type: String, default: "" },
    title: { type: String, required: true },
    tags: { type: Schema.Types.Mixed, default: [] }, // {icon, label}[]
    order: { type: Number, default: 0 },
  },
  { timestamps: true, toJSON: { virtuals: true }, virtuals: { id: { get() { return String(this._id); } } } }
);

export const SkillCategoryModel =
  mongoose.models.SkillCategory || mongoose.model("SkillCategory", SkillCategorySchema);
