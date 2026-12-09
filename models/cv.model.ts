import mongoose, { Schema } from "mongoose";

// ─── CV — single-page CV / resume document (admin se editable, /cv page se render) ───

const CVSchema = new Schema(
  {
    _id: { type: String, default: "main" },

    name: { type: String, default: "AYESHA" },
    role: { type: String, default: "MERN Stack Developer" },

    objective: { type: String, default: "" },

    contact: {
      email: { type: String, default: "" },
      phone: { type: String, default: "" },
      location: { type: String, default: "" },
      nationality: { type: String, default: "" },
      religion: { type: String, default: "" },
      gender: { type: String, default: "" },
      dob: { type: String, default: "" },
      maritalStatus: { type: String, default: "" },
    },

    education: { type: Schema.Types.Mixed, default: [] },  // {institute, degree, year, score}[]
    experience: { type: Schema.Types.Mixed, default: [] }, // {company, period, role, description}[]
    projects: { type: Schema.Types.Mixed, default: [] },   // {name, description}[]
    skills: { type: Schema.Types.Mixed, default: [] },     // string[]
    achievements: { type: Schema.Types.Mixed, default: [] }, // string[]
    languages: { type: Schema.Types.Mixed, default: [] },    // string[]
    interests: { type: Schema.Types.Mixed, default: [] },    // string[]
    activities: { type: Schema.Types.Mixed, default: [] },   // string[]
  },
  { timestamps: true }
);

export const CVModel = mongoose.models.CV || mongoose.model("CV", CVSchema);
