import { SiteConfigModel } from "../models/site-config.model.js";
import { ensureSeed, getSitePayload, clearSitePayloadCache } from "../seed/index.js";
import { DEFAULT_SITE } from "../seed/defaults.js";
import { validateSiteSection } from "../services/validation.service.js";
import { env } from "../config/env.js";
import { ProjectModel } from "../models/project.model.js";

// ─── Site config controller ───

/** Public payload (portfolio live polling + admin pages). */
export async function getPublicPayload(req, res) {
  try {
    const payload = await getSitePayload();
    res.json(payload);
  } catch (e) {
    console.error("[api/config] failed:", e instanceof Error ? e.message : e);
    res.status(500).json({ error: "Failed to load site data" });
  }
}

/** Section-wise merge update — sirf diye gaye sections overwrite hote hain. */
export async function updateConfig(req, res) {
  try {
    await ensureSeed();
    const sections = req.body ?? {};

    const allowed = new Set([
      "seo", "theme", "navbar", "hero", "projectsHead", "skillsHead",
      "about", "contact", "footer",
    ]);

    const cfg = await SiteConfigModel.findById("main");
    if (!cfg) return res.status(404).json({ error: "Config not found" });

    const current = { ...(cfg.data ?? {}) };
    let changed = false;
    for (const [key, value] of Object.entries(sections)) {
      if (!allowed.has(key)) continue;
      const error = validateSiteSection(key, value);
      if (error) return res.status(400).json({ error: `${key}: ${error}` });
      current[key] = value;
      changed = true;
    }
    if (!changed) {
      return res.status(400).json({ error: "No valid section provided" });
    }

    cfg.data = current;
    cfg.markModified("data");
    await cfg.save();
    clearSitePayloadCache();

    res.json({ ok: true });
  } catch {
    res.status(400).json({ error: "Invalid request" });
  }
}

/** Generate useful SEO defaults from the content already entered in the portfolio. */
export async function autoFillSeo(req, res) {
  try {
    await ensureSeed();
    const cfg = await SiteConfigModel.findById("main");
    if (!cfg) return res.status(404).json({ error: "Config not found" });
    const data = cfg.data ?? {};
    const hero = data.hero ?? {};
    const roles = Array.isArray(hero.roles) ? hero.roles.filter(Boolean) : [];
    const projectCount = await ProjectModel.countDocuments();
    const name = String(hero.name || "Ayesha").trim();
    const role = String(roles[0] || "MERN Stack Developer").trim();
    const description = String(hero.description || "").trim();
    const projectText = projectCount ? ` Explore ${projectCount} featured projects.` : "";
    const seo = {
      title: `${name} — ${role}`.slice(0, 70),
      description: `${description || `${name} — ${role} portfolio.`}${projectText}`.slice(0, 160),
      ogImage: String(hero.photoUrl || "").trim(),
      canonicalUrl: /^https?:\/\//i.test(env.frontendUrl) && !/localhost|127\.0\.0\.1/i.test(env.frontendUrl)
        ? env.frontendUrl.replace(/\/+$/, "") : "",
      robots: "index,follow",
    };
    const error = validateSiteSection("seo", seo);
    if (error) return res.status(400).json({ error });
    cfg.data = { ...data, seo };
    cfg.markModified("data");
    await cfg.save();
    clearSitePayloadCache();
    return res.json({ ok: true, seo });
  } catch (error) {
    console.error("[api/admin/seo/auto-fill] failed:", error.message);
    return res.status(400).json({ error: "Could not generate SEO settings" });
  }
}
