import { connectDB } from "../config/db.js";
import { ensureSeed, clearSitePayloadCache } from "../seed/index.js";
import { SkillCategoryModel } from "../models/skill.model.js";
import { validateSkill } from "../services/validation.service.js";

// ─── Skills controller (CRUD + reorder) ───

export async function createSkill(req, res) {
  try {
    await ensureSeed();
    const body = req.body ?? {};
    const error = validateSkill(body);
    if (error) return res.status(400).json({ error });
    const last = await SkillCategoryModel.findOne().sort({ order: "desc" });
    const created = await SkillCategoryModel.create({
      icon: String(body.icon ?? "fa-solid fa-code"),
      title: body.title,
      tags: Array.isArray(body.tags) ? body.tags : [],
      order: (last?.order ?? -1) + 1,
    });
    clearSitePayloadCache();
    res.json({ ok: true, id: String(created._id) });
  } catch {
    res.status(500).json({ error: "Skill create failed" });
  }
}

export async function updateSkill(req, res) {
  try {
    await ensureSeed();
    const body = req.body ?? {};
    const s = await SkillCategoryModel.findById(req.params.id);
    if (!s) return res.status(404).json({ error: "Skill category not found" });

    const error = validateSkill(body, { partial: true });
    if (error) return res.status(400).json({ error });

    if (body.icon !== undefined) s.icon = String(body.icon);
    if (body.title !== undefined) s.title = String(body.title);
    if (Array.isArray(body.tags)) s.tags = body.tags;

    await s.save();
    clearSitePayloadCache();
    res.json({ ok: true });
  } catch {
    res.status(500).json({ error: "Skill update failed" });
  }
}

export async function deleteSkill(req, res) {
  try {
    await ensureSeed();
    const r = await SkillCategoryModel.deleteOne({ _id: req.params.id });
    if (r.deletedCount === 0) {
      return res.status(404).json({ error: "Skill category not found" });
    }
    clearSitePayloadCache();
    res.json({ ok: true });
  } catch {
    res.status(500).json({ error: "Skill delete failed" });
  }
}

export async function reorderSkills(req, res) {
  try {
    await connectDB();
    const ids = req.body?.ids;
    for (let i = 0; i < ids.length; i++) {
      await SkillCategoryModel.updateOne({ _id: ids[i] }, { $set: { order: i } });
    }
    clearSitePayloadCache();
    res.json({ ok: true });
  } catch {
    res.status(500).json({ error: "Reorder failed" });
  }
}
