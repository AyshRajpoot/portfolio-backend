import mongoose, { Schema } from "mongoose";

// ─── Media — uploaded files (Cloudinary URL stored) ───

const MediaSchema = new Schema(
  {
    filename: { type: String, required: [true, "Filename is required"], trim: true },
    mimetype: { type: String, required: [true, "File type is required"], trim: true },
    size: { type: Number, default: 0 },
    url: { type: String, default: "" },
    publicId: { type: String, default: "" },
    data: { type: String, default: "" }, // legacy base64 records
  },
  { timestamps: true, toJSON: { virtuals: true }, virtuals: { id: { get() { return String(this._id); } } } }
);

export const MediaModel =
  mongoose.models.Media || mongoose.model("Media", MediaSchema);
