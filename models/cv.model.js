import mongoose, { Schema } from "mongoose";

// ─── CV — single-page CV / resume document (admin se editable, /cv page se render) ───

const CVSchema = new Schema(
  {
    _id: { type: String, default: "main" },
    name: { type: String, required: [true, "CV name is required"], trim: true, minlength: [1, "CV name is required"], default: "AYESHA" },
    role: { type: String, required: [true, "CV role is required"], trim: true, minlength: [1, "CV role is required"], default: "MERN Stack Developer" },
    photoUrl: { type: String, default: "" },
    objective: { type: String, default: "" },
    contact: {
      email: {
        type: String,
        required: [true, "Contact email is required"],
        trim: true,
        lowercase: true,
        match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Valid contact email is required"],
        default: "",
      },
      phone: { type: String, default: "" },
      location: { type: String, default: "" },
      nationality: { type: String, default: "" },
      religion: { type: String, default: "" },
      gender: { type: String, default: "" },
      dob: { type: String, default: "" },
      maritalStatus: { type: String, default: "" },
    },
    education: { type: Schema.Types.Mixed, default: [] },
    experience: { type: Schema.Types.Mixed, default: [] },
    projects: { type: Schema.Types.Mixed, default: [] },
    skills: { type: Schema.Types.Mixed, default: [] },
    achievements: { type: Schema.Types.Mixed, default: [] },
    languages: { type: Schema.Types.Mixed, default: [] },
    interests: { type: Schema.Types.Mixed, default: [] },
    activities: { type: Schema.Types.Mixed, default: [] },
  },
  { timestamps: true }
);

export const CVModel = mongoose.models.CV || mongoose.model("CV", CVSchema);
