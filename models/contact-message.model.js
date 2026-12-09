import mongoose, { Schema } from "mongoose";

// ─── ContactMessage — portfolio contact form ki submissions (inbox) ───

const ContactMessageSchema = new Schema(
  {
    name: { type: String, required: [true, "Name is required"], trim: true, minlength: [1, "Name is required"] },
    email: { type: String, required: [true, "Email is required"], trim: true, lowercase: true, match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Valid email is required"] },
    subject: { type: String, default: "" },
    message: { type: String, required: [true, "Message is required"], trim: true, minlength: [1, "Message is required"] },
    read: { type: Boolean, default: false },
    mailed: { type: Boolean, default: false }, // email notify hua ya nahi
  },
  { timestamps: true, toJSON: { virtuals: true }, virtuals: { id: { get() { return String(this._id); } } } }
);

export const ContactMessageModel =
  mongoose.models.ContactMessage || mongoose.model("ContactMessage", ContactMessageSchema);
