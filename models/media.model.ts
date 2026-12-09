import mongoose, { Schema } from "mongoose";

// ─── Media — uploaded images/files (base64 stored) ───

const MediaSchema = new Schema(
  {
    filename: { type: String, required: true },
    mimetype: { type: String, required: true },
    size: { type: Number, default: 0 },
    data: { type: String, required: true }, // base64
  },
  { timestamps: true, toJSON: { virtuals: true }, virtuals: { id: { get() { return String(this._id); } } } }
);

export const MediaModel =
  mongoose.models.Media || mongoose.model("Media", MediaSchema);
