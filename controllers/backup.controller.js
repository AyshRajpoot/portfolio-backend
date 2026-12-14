import { connectDB } from "../config/db.js";
import { SiteConfigModel } from "../models/site-config.model.js";
import { ProjectModel } from "../models/project.model.js";
import { SkillCategoryModel } from "../models/skill.model.js";
import { CVModel } from "../models/cv.model.js";
import { ensureSeed } from "../seed/index.js";
import { validateSiteSection, validateProject, validateSkill } from "../services/validation.service.js";
import crypto from "node:crypto";
import { env } from "../config/env.js";
import { getSession } from "../services/auth.service.js";

const BACKUP_VERSION = 1;
const dateStamp = () => new Date().toISOString().replace(/[:.]/g, "-");
const ticketSignature = (value) => crypto.createHmac("sha256", env.sessionSecret).update(value).digest("base64url");

export async function createBackupTicket(req, res) {
  const session = await getSession(req);
  if (!session) return res.status(401).json({ error: "Unauthorized" });
  const payload = Buffer.from(JSON.stringify({
    adminId: session.adminId,
    expiresAt: Date.now() + 60 * 1000,
  })).toString("base64url");
  return res.json({ ticket: `${payload}.${ticketSignature(payload)}` });
}

async function hasBackupAccess(req) {
  const ticket = String(req.query?.ticket || "");
  if (ticket) {
    const [payload, signature] = ticket.split(".");
    const expected = payload ? ticketSignature(payload) : "";
    if (!payload || !signature || signature.length !== expected.length
      || !crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) return false;
    try {
      const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
      return data.expiresAt > Date.now() && !!data.adminId;
    } catch {
      return false;
    }
  }
  return !!(await getSession(req));
}

export async function downloadBackup(req, res) {
  try {
    if (!(await hasBackupAccess(req))) return res.status(401).json({ error: "Unauthorized" });
    await ensureSeed();
    const [config, projects, skills, cv] = await Promise.all([
      SiteConfigModel.findById("main").lean(),
      ProjectModel.find().sort({ order: 1 }).lean(),
      SkillCategoryModel.find().sort({ order: 1 }).lean(),
      CVModel.findById("main").lean(),
    ]);
    // Deliberately exclude admin credentials, sessions, SMTP and Cloudinary secrets.
    const payload = {
      backupVersion: BACKUP_VERSION,
      createdAt: new Date().toISOString(),
      config: config?.data || {},
      projects: projects.map(({ _id, __v, createdAt, updatedAt, ...item }) => ({ ...item, id: String(_id) })),
      skills: skills.map(({ _id, __v, createdAt, updatedAt, ...item }) => ({ ...item, id: String(_id) })),
      cv: cv ? Object.fromEntries(Object.entries(cv).filter(([key]) => !["_id", "__v", "createdAt", "updatedAt"].includes(key))) : null,
    };
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename="portfolio-backup-${dateStamp()}.json"`);
    return res.status(200).send(JSON.stringify(payload, null, 2));
  } catch (error) {
    console.error("[backup] download failed:", error.message);
    return res.status(500).json({ error: "Backup generation failed" });
  }
}

export async function restoreBackup(req, res) {
  try {
    if (req.body?.confirm !== "RESTORE") {
      return res.status(400).json({ error: "Type RESTORE to confirm replacement of portfolio content" });
    }
    const backup = req.body?.backup;
    if (!backup || backup.backupVersion !== BACKUP_VERSION || !backup.config || !Array.isArray(backup.projects) || !Array.isArray(backup.skills)) {
      return res.status(400).json({ error: "Invalid or unsupported backup file" });
    }
    for (const key of ["seo", "theme", "navbar", "hero", "projectsHead", "skillsHead", "about", "contact", "footer"]) {
      if (backup.config[key] !== undefined) {
        const error = validateSiteSection(key, backup.config[key]);
        if (error) return res.status(400).json({ error: `${key}: ${error}` });
      }
    }
    for (const project of backup.projects) {
      const error = validateProject(project);
      if (error) return res.status(400).json({ error: `Project backup invalid: ${error}` });
    }
    for (const skill of backup.skills) {
      const error = validateSkill(skill);
      if (error) return res.status(400).json({ error: `Skill backup invalid: ${error}` });
    }
    await ensureSeed();
    const config = await SiteConfigModel.findById("main");
    if (!config) return res.status(404).json({ error: "Config not found" });
    config.data = backup.config;
    config.markModified("data");
    await config.save();

    await ProjectModel.deleteMany({});
    if (backup.projects.length) {
      await ProjectModel.insertMany(backup.projects.map((item, index) => ({
        divider: String(item.divider || item.title || ""),
        badge: String(item.badge || ""), badgeIcon: String(item.badgeIcon || ""),
        icon: String(item.icon || ""), title: String(item.title || ""),
        subtitle: String(item.subtitle || ""), description: String(item.description || ""),
        links: Array.isArray(item.links) ? item.links : [], tags: Array.isArray(item.tags) ? item.tags : [],
        images: Array.isArray(item.images) ? item.images : [], visible: item.visible !== false,
        order: Number.isFinite(Number(item.order)) ? Number(item.order) : index,
      })));
    }
    await SkillCategoryModel.deleteMany({});
    if (backup.skills.length) {
      await SkillCategoryModel.insertMany(backup.skills.map((item, index) => ({
        icon: String(item.icon || ""), title: String(item.title || ""),
        tags: Array.isArray(item.tags) ? item.tags : [], order: Number.isFinite(Number(item.order)) ? Number(item.order) : index,
      })));
    }
    if (backup.cv && typeof backup.cv === "object") {
      await CVModel.findByIdAndUpdate("main", { ...backup.cv, _id: "main" }, { upsert: true, runValidators: true });
    }
    return res.json({ ok: true });
  } catch (error) {
    console.error("[backup] restore failed:", error.message);
    return res.status(400).json({ error: "Backup restore failed. Existing content may be partially restored." });
  }
}
