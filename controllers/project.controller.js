import { connectDB } from "../config/db.js";
import { ensureSeed } from "../seed/index.js";
import { ProjectModel } from "../models/project.model.js";
import { validateProject } from "../services/validation.service.js";

// ─── Projects controller (CRUD + reorder) ───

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
      title: body.title,
      subtitle: String(body.subtitle ?? ""),
      description: String(body.description ?? ""),
      links: Array.isArray(body.links) ? body.links : [],
      tags: Array.isArray(body.tags) ? body.tags : [],
      images: Array.isArray(body.images) ? body.images : [],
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

    const set = (k, fallback) => (body[k] !== undefined ? String(body[k]) : fallback);

    p.title = set("title", p.title);
    p.divider = set("divider", p.divider);
    p.badge = set("badge", p.badge);
    p.badgeIcon = set("badgeIcon", p.badgeIcon);
    p.icon = set("icon", p.icon);
    p.subtitle = set("subtitle", p.subtitle);
    p.description = set("description", p.description);
    if (Array.isArray(body.links)) p.links = body.links;
    if (Array.isArray(body.tags)) p.tags = body.tags;
    if (Array.isArray(body.images)) p.images = body.images;
    if (body.visible !== undefined) p.visible = body.visible !== false;

    await p.save();
    res.json({ ok: true });
  } catch {
    res.status(500).json({ error: "Project update failed" });
  }
}

export async function deleteProject(req, res) {
  try {
    await ensureSeed();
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
    for (let i = 0; i < ids.length; i++) {
      await ProjectModel.updateOne({ _id: ids[i] }, { $set: { order: i } });
    }
    res.json({ ok: true });
  } catch {
    res.status(500).json({ error: "Reorder failed" });
  }
}
