import { SiteConfigModel } from "../models/site-config.model.js";
import { ensureSeed, getSitePayload } from "../seed/index.js";
import { DEFAULT_SITE } from "../seed/defaults.js";
import { validateSiteSection } from "../services/validation.service.js";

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

    res.json({ ok: true });
  } catch {
    res.status(400).json({ error: "Invalid request" });
  }
}
