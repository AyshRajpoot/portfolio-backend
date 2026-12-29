import { ensureSeed } from "../seed/index.js";
import { CVModel } from "../models/cv.model.js";
import { DEFAULT_CV, LEGACY_OBJECTIVE } from "../seed/cv-defaults.js";
import { validateCv } from "../services/validation.service.js";

// ─── CV controller — single-page CV data (get/update) ───

export async function getCv() {
  await ensureSeed();
  const cv = await CVModel.findById("main").lean();
  if (!cv) return DEFAULT_CV;
  const { _id, __v, createdAt, updatedAt, ...rest } = cv;
  if (rest.objective === LEGACY_OBJECTIVE) rest.objective = DEFAULT_CV.objective;
  return rest;
}

/** Public — /cv page ke liye. */
export async function getPublicCv(req, res) {
  try {
    res.json({ cv: await getCv() });
  } catch {
    res.status(500).json({ error: "CV load failed" });
  }
}

/** Admin — CV data get. */
export async function getAdminCv(req, res) {
  try {
    res.json({ cv: await getCv() });
  } catch {
    res.status(500).json({ error: "CV load failed" });
  }
}

/** Admin — CV update. */
export async function updateCv(req, res) {
  try {
    await ensureSeed();
    const body = req.body ?? {};
    const cv = await CVModel.findById("main");
    if (!cv) return res.status(404).json({ error: "CV not found" });

    const error = validateCv(body);
    if (error) return res.status(400).json({ error });

    const strField = (k, fallback) =>
      typeof body[k] === "string" && body[k] ? String(body[k]) : fallback;

    cv.name = strField("name", cv.name);
    cv.role = strField("role", cv.role);
    cv.objective = typeof body.objective === "string" ? body.objective : cv.objective;

    if (body.contact && typeof body.contact === "object") {
      cv.contact = { ...(cv.contact ?? {}), ...body.contact };
      cv.markModified("contact");
    }

    const arrKeys = ["education", "experience", "projects", "skills", "achievements", "languages", "interests", "activities"];
    for (const k of arrKeys) {
      if (Array.isArray(body[k])) {
        cv[k] = body[k];
        cv.markModified(k);
      }
    }

    await cv.save();
    res.json({ ok: true });
  } catch {
    res.status(500).json({ error: "CV update failed" });
  }
}
