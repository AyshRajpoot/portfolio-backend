import { NextResponse } from "next/server";
import { ensureSeed } from "@backend/seed";
import { CVModel } from "@backend/models/cv.model";
import { DEFAULT_CV, LEGACY_OBJECTIVE } from "@backend/seed/cv-defaults";
import type { CvData } from "@/lib/types";

// ─── CV controller — single-page CV data (get/update) ───

export async function getCv(): Promise<CvData> {
  await ensureSeed();
  const cv = await CVModel.findById("main").lean();
  if (!cv) return DEFAULT_CV;
  const { _id, __v, createdAt, updatedAt, ...rest } = cv as Record<string, unknown>;
  if (rest.objective === LEGACY_OBJECTIVE) rest.objective = DEFAULT_CV.objective;
  return rest as unknown as CvData;
}

export async function updateCv(body: Partial<CvData>) {
  await ensureSeed();
  const cv = await CVModel.findById("main");
  if (!cv) return NextResponse.json({ error: "CV not found" }, { status: 404 });

  const strField = (k: keyof CvData, fallback: string) =>
    typeof body[k] === "string" && body[k] ? String(body[k]) : fallback;

  cv.name = strField("name", cv.name);
  cv.role = strField("role", cv.role);
  cv.objective = typeof body.objective === "string" ? body.objective : cv.objective;

  if (body.contact) {
    cv.contact = { ...cv.contact, ...body.contact } as typeof cv.contact;
  }

  const arr = (k: "education" | "experience" | "projects" | "skills" | "achievements" | "languages" | "interests" | "activities") => {
    if (Array.isArray(body[k])) {
      (cv as unknown as Record<string, unknown>)[k] = body[k];
      cv.markModified(k);
    }
  };
  arr("education"); arr("experience"); arr("projects"); arr("skills");
  arr("achievements"); arr("languages"); arr("interests"); arr("activities");

  await cv.save();
  return NextResponse.json({ ok: true });
}
