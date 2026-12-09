// One-time DB update: add Zeolit storefront screenshots to the live
// "Zeolit — User Panel · Storefront" project's images array.
// Mirrors backend/seed/defaults.js so DB and seed stay in sync.
// NOTE: lives in backend/scripts/ so `mongoose` resolves from backend/node_modules.
import mongoose from "mongoose";
import { DEFAULT_PROJECTS } from "../seed/defaults.js";

const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/ayesha_portfolio";

const ProjectSchema = new mongoose.Schema(
  {
    divider: String,
    badge: String,
    badgeIcon: String,
    icon: String,
    title: { type: String, required: true },
    subtitle: String,
    description: String,
    links: mongoose.Schema.Types.Mixed,
    tags: mongoose.Schema.Types.Mixed,
    images: mongoose.Schema.Types.Mixed,
    order: Number,
  },
  { timestamps: true, strict: false }
);
const Project = mongoose.models.Project || mongoose.model("Project", ProjectSchema);

const zeolitSeed = DEFAULT_PROJECTS.find((p) => p.title === "Zeolit — User Panel · Storefront");
if (!zeolitSeed) {
  console.error("Zeolit storefront project not found in DEFAULT_PROJECTS");
  process.exit(1);
}

await mongoose.connect(MONGO_URI);
const doc = await Project.findOne({ title: "Zeolit — User Panel · Storefront" });
if (!doc) {
  console.error("Zeolit storefront project not found in DB");
  process.exit(1);
}

const before = Array.isArray(doc.images) ? doc.images.length : 0;
doc.images = zeolitSeed.images;
await doc.save();
console.log(`Zeolit storefront images: ${before} -> ${doc.images.length}`);
await mongoose.disconnect();
console.log("DONE");
