import { connectDB } from "../config/db.js";
import { ensureSeed } from "../seed/index.js";
import { ProjectModel } from "../models/project.model.js";
import { validateProject } from "../services/validation.service.js";
import { MediaModel } from "../models/media.model.js";
import { deleteCloudinaryAsset } from "../services/cloudinary.service.js";

// ─── Projects controller (CRUD + reorder) ───

const text = (value) => String(value ?? "").trim();

/** Normalize nested lists before saving: trim values, drop empty rows and duplicate links. */
function cleanLinks(links) {
  if (!Array.isArray(links)) return [];
  const seen = new Set();
  const out = [];
  for (const link of links) {
    if (!link) continue;
    const label = text(link.label);
    const href = text(link.href);
    if (!label || !href) continue;
    const key = href.replace(/\/+$/, "").toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ label, href, icon: text(link.icon) || "fa-solid fa-arrow-up-right-from-square" });
  }
  return out;
}

function cleanTags(tags) {
  if (!Array.isArray(tags)) return [];
  return tags
    .filter((tag) => tag && text(tag.label))
    .map((tag) => ({ label: text(tag.label), icon: text(tag.icon) || "fa-solid fa-code" }));
}

function cleanImages(images) {
  if (!Array.isArray(images)) return [];
  return images
    .filter((image) => image && text(image.url))
    .map((image) => ({ url: text(image.url), caption: text(image.caption) }));
}

export async function createProject(req, res) {
  try {
    await ensureSeed();
    const body = req.body ?? {};
    const error = validateProject(body);
    if (error) return res.status(400).json({ error });
    const last = await ProjectModel.findOne().sort({ order: "desc" });
    const created = await ProjectModel.create({
      divider: String(body.divider ?? body.title),
      badge: String(body.badge ?? ""),
      badgeIcon: String(body.badgeIcon ?? "fa-solid fa-star"),
      icon: String(body.icon ?? "fa-solid fa-star"),
      title: text(body.title),
      subtitle: text(body.subtitle),
      description: text(body.description),
      links: cleanLinks(body.links),
      tags: cleanTags(body.tags),
      images: cleanImages(body.images),
      visible: body.visible !== false,
      order: (last?.order ?? -1) + 1,
    });
    res.json({ ok: true, id: String(created._id) });
  } catch {
    res.status(500).json({ error: "Project create failed" });
  }
}

export async function updateProject(req, res) {
  try {
    await ensureSeed();
    const { id } = req.params;
    const body = req.body ?? {};
    const p = await ProjectModel.findById(id);
    if (!p) return res.status(404).json({ error: "Project not found" });

    const error = validateProject(body, { partial: true });
    if (error) return res.status(400).json({ error });

    const oldImages = Array.isArray(p.images) ? p.images : [];
    const set = (k, fallback) => (body[k] !== undefined ? String(body[k]) : fallback);

    p.title = set("title", p.title);
    p.divider = set("divider", p.divider);
    p.badge = set("badge", p.badge);
    p.badgeIcon = set("badgeIcon", p.badgeIcon);
    p.icon = set("icon", p.icon);
    p.subtitle = set("subtitle", p.subtitle);
    p.description = set("description", p.description);
    if (Array.isArray(body.links)) p.links = cleanLinks(body.links);
    if (Array.isArray(body.tags)) p.tags = cleanTags(body.tags);
    if (Array.isArray(body.images)) p.images = cleanImages(body.images);
    if (body.visible !== undefined) p.visible = body.visible !== false;

    await p.save();
    if (Array.isArray(body.images)) {
      const currentUrls = new Set(cleanImages(body.images).map((image) => image.url));
      const removed = oldImages.filter((image) => image?.url && !currentUrls.has(String(image.url)));
      for (const image of removed) {
        const stillUsed = await ProjectModel.exists({
          _id: { $ne: p._id },
          "images.url": image.url,
        });
        if (stillUsed) continue;
        await deleteCloudinaryAsset(image);
        await MediaModel.deleteMany({ url: image.url });
      }
    }
    res.json({ ok: true });
  } catch {
    res.status(500).json({ error: "Project update failed" });
  }
}

export async function deleteProject(req, res) {
  try {
    await ensureSeed();
    const project = await ProjectModel.findById(req.params.id).lean();
    if (!project) return res.status(404).json({ error: "Project not found" });
    const images = Array.isArray(project.images) ? project.images : [];
    for (const image of images) {
      if (!image?.url) continue;
      const used = await ProjectModel.exists({
        _id: { $ne: project._id },
        "images.url": image.url,
      });
      if (!used) {
        await deleteCloudinaryAsset(image);
        await MediaModel.deleteMany({ url: image.url });
      }
    }
    const res2 = await ProjectModel.deleteOne({ _id: req.params.id });
    if (res2.deletedCount === 0) {
      return res.status(404).json({ error: "Project not found" });
    }
    res.json({ ok: true });
  } catch {
    res.status(500).json({ error: "Project delete failed" });
  }
}

export async function reorderProjects(req, res) {
  try {
    await connectDB();
    const ids = req.body?.ids;
    const result = await ProjectModel.bulkWrite(ids.map((id, order) => ({
      updateOne: { filter: { _id: id }, update: { $set: { order } } },
    })));
    if (result.matchedCount !== ids.length) return res.status(409).json({ error: "Project list changed" });
    res.json({ ok: true });
  } catch {
    res.status(500).json({ error: "Reorder failed" });
  }
}
