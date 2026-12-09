import mongoose, { Schema } from "mongoose";

// ─── SkillCategory — skills section ki ek category ───

const SkillCategorySchema = new Schema(
  {
    icon: { type: String, default: "" },
    title: { type: String, required: [true, "Category title is required"], trim: true, minlength: [1, "Category title is required"] },
    tags: {
      type: Schema.Types.Mixed,
      default: [],
      validate: [
        { validator: Array.isArray, message: "Skill tags must be a list" },
        { validator: (v) => !Array.isArray(v) || v.length >= 1, message: "At least one skill tag is required" },
        { validator: (v) => !Array.isArray(v) || v.every((t) => t && String(t.label ?? "").trim()), message: "Every skill needs a label" },
      ],
    },
    order: { type: Number, default: 0 },
  },
  { timestamps: true, toJSON: { virtuals: true }, virtuals: { id: { get() { return String(this._id); } } } }
);

export const SkillCategoryModel =
  mongoose.models.SkillCategory || mongoose.model("SkillCategory", SkillCategorySchema);
