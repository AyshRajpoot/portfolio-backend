import mongoose, { Schema } from "mongoose";

// ─── ContactMessage — portfolio contact form ki submissions (inbox) ───

const ContactMessageSchema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true },
    subject: { type: String, default: "" },
    message: { type: String, required: true },
    read: { type: Boolean, default: false },
    mailed: { type: Boolean, default: false }, // email notify hua ya nahi
  },
  { timestamps: true, toJSON: { virtuals: true }, virtuals: { id: { get() { return String(this._id); } } } }
);

export const ContactMessageModel =
  mongoose.models.ContactMessage || mongoose.model("ContactMessage", ContactMessageSchema);
