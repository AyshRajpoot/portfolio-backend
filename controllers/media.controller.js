import { ensureSeed } from "../seed/index.js";
import { MediaModel } from "../models/media.model.js";
import { SiteConfigModel } from "../models/site-config.model.js";
import { decryptSecret } from "../services/secret.service.js";
import { env } from "../config/env.js";
import crypto from "node:crypto";
import { deleteCloudinaryAsset } from "../services/cloudinary.service.js";
import { ProjectModel } from "../models/project.model.js";

// ─── Media controller (upload / list / delete / serve) ───

const MAX_SIZE = 10 * 1024 * 1024; // 10MB

export async function listMedia(req, res) {
  await ensureSeed();
  const rows = await MediaModel.find().sort({ createdAt: "desc" }).select("-data").lean();
  res.json({
    items: rows.map((m) => ({
      id: String(m._id),
      filename: m.filename,
      mimetype: m.mimetype,
      size: m.size,
      url: m.url || `/api/media/${m._id}`,
    })),
  });
}

export async function uploadMedia(req, res) {
  try {
    const file = req.file;
    if (!file) return res.status(400).json({ error: "File required" });
    if (file.size > MAX_SIZE) {
      return res.status(413).json({ error: "File must be smaller than 10MB" });
    }
    await ensureSeed();

    const cfg = await SiteConfigModel.findById("main").lean();
    const cloud = cfg?.cloudinary ?? {};
    const cloudName = cloud.cloudName || env.cloudinary.cloudName;
    const apiKey = cloud.apiKey || env.cloudinary.apiKey;
    const apiSecret = decryptSecret(cloud.apiSecret) || env.cloudinary.apiSecret;
    if (!cloudName || !apiKey || !apiSecret) {
      return res.status(400).json({ error: "Configure Cloudinary credentials in Email & Integrations before uploading media." });
    }

    const timestamp = Math.floor(Date.now() / 1000);
    const folder = "ayesha-portfolio";
    const signature = crypto.createHash("sha1").update(`folder=${folder}&timestamp=${timestamp}${apiSecret}`).digest("hex");
    const form = new FormData();
    form.append("file", new Blob([file.buffer], { type: file.mimetype }), file.originalname || "upload");
    form.append("api_key", apiKey);
    form.append("timestamp", String(timestamp));
    form.append("folder", folder);
    form.append("signature", signature);
    const cloudRes = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/auto/upload`, { method: "POST", body: form });
    const cloudJson = await cloudRes.json();
    if (!cloudRes.ok || !cloudJson.secure_url) throw new Error(cloudJson.error?.message || "Cloudinary upload failed");

    const created = await MediaModel.create({
      filename: file.originalname || "upload",
      mimetype: file.mimetype || "application/octet-stream",
      size: file.size,
      url: cloudJson.secure_url,
      publicId: cloudJson.public_id || "",
    });

    res.json({ ok: true, id: String(created._id), url: cloudJson.secure_url });
  } catch (e) {
    res.status(500).json({ error: e instanceof Error ? e.message : "Upload failed" });
  }
}

export async function deleteMedia(req, res) {
  try {
    await ensureSeed();
    const media = await MediaModel.findById(req.params.id).lean();
    if (!media) return res.status(404).json({ error: "Media not found" });
    const used = await ProjectModel.exists({ "images.url": media.url });
    if (used) {
      return res.status(409).json({ error: "This image is still used by a project. Remove it from the project first." });
    }
    if (media.url || media.publicId) await deleteCloudinaryAsset(media);
    const r = await MediaModel.deleteOne({ _id: req.params.id });
    if (r.deletedCount === 0) {
      return res.status(404).json({ error: "Media not found" });
    }
    res.json({ ok: true });
  } catch {
    res.status(500).json({ error: "Delete failed" });
  }
}

export async function serveMedia(req, res) {
  try {
    const m = await MediaModel.findById(req.params.id);
    if (!m) return res.status(404).json({ error: "Not found" });
    if (m.url) return res.redirect(m.url);

    const buf = Buffer.from(m.data, "base64");
    res.setHeader("Content-Type", m.mimetype);
    res.setHeader("Content-Length", String(buf.length));
    res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
    if (req.query.download === "1") {
      res.setHeader("Content-Disposition", `attachment; filename="${m.filename.replace(/"/g, "")}"`);
    }
    res.status(200).end(buf);
  } catch {
    res.status(500).json({ error: "Media serve failed" });
  }
}
