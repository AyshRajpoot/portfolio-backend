import mongoose from "mongoose";

const pageViewSchema = new mongoose.Schema({
  path: { type: String, required: true, maxlength: 300 },
  title: { type: String, default: "", maxlength: 200 },
  startedAt: { type: Date, default: Date.now },
  lastSeenAt: { type: Date, default: Date.now },
  durationSeconds: { type: Number, default: 0, min: 0, max: 86400 },
}, { _id: false });

const analyticsVisitSchema = new mongoose.Schema({
  sessionId: { type: String, required: true, unique: true, index: true },
  visitorId: { type: String, default: "", maxlength: 100, index: true },
  ip: { type: String, default: "", maxlength: 100 },
  isLocalhost: Boolean,
  returning: { type: Boolean, default: false },
  organization: { type: String, default: "", maxlength: 160 },
  isp: { type: String, default: "", maxlength: 160 },
  ipHash: { type: String, default: "", maxlength: 128 },
  country: { type: String, default: "Unknown", maxlength: 100 },
  city: { type: String, default: "Unknown", maxlength: 100 },
  userAgent: { type: String, default: "", maxlength: 1000 },
  device: { type: String, default: "Unknown", maxlength: 80 },
  browser: { type: String, default: "Unknown", maxlength: 100 },
  os: { type: String, default: "Unknown", maxlength: 100 },
  referrer: { type: String, default: "", maxlength: 500 },
  sections: { type: [String], default: [] },
  firstSeenAt: { type: Date, default: Date.now, index: true },
  lastSeenAt: { type: Date, default: Date.now, index: true },
  pageViews: { type: [pageViewSchema], default: [] },
}, { timestamps: true });

export const AnalyticsVisitModel = mongoose.models.AnalyticsVisit
  || mongoose.model("AnalyticsVisit", analyticsVisitSchema);
