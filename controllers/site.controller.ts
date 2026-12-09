import { NextResponse } from "next/server";
import { SiteConfigModel } from "@backend/models/site-config.model";
import { ensureSeed, getSitePayload } from "@backend/seed";
import { connectDB } from "@backend/config/db";
import { DEFAULT_SITE } from "@backend/seed/defaults";
import type { SiteData } from "@/lib/types";

// ─── Site config controller ───

/** Public payload (portfolio live polling + admin pages). */
export async function getPublicPayload() {
  try {
    const payload = await getSitePayload();
    return NextResponse.json(payload);
  } catch (e) {
    console.error("[api/config] failed:", e instanceof Error ? e.message : e);
    return NextResponse.json({ error: "Failed to load site data" }, { status: 500 });
  }
}

/** Section-wise merge update — sirf diye gaye sections overwrite hote hain. */
export async function updateConfig(sections: Record<string, unknown>) {
  await ensureSeed();

  const allowed = new Set([
    "seo", "theme", "navbar", "hero", "projectsHead", "skillsHead",
    "about", "contact", "footer",
  ]);

  const cfg = await SiteConfigModel.findById("main");
  if (!cfg) {
    return NextResponse.json({ error: "Config not found" }, { status: 404 });
  }

  const current: SiteData = { ...(cfg.data as SiteData) };
  let changed = false;
  for (const [key, value] of Object.entries(sections)) {
    if (!allowed.has(key)) continue;
    (current as Record<string, unknown>)[key] = value;
    changed = true;
  }
  if (!changed) {
    return NextResponse.json({ error: "Koi valid section nahi mila" }, { status: 400 });
  }

  cfg.data = current;
  cfg.markModified("data");
  await cfg.save();

  return NextResponse.json({ ok: true });
}

/** Reset config to defaults (utilities ke liye — abhi unused). */
export async function resetConfig() {
  await connectDB();
  await SiteConfigModel.updateOne(
    { _id: "main" },
    { $set: { data: DEFAULT_SITE } },
    { upsert: true }
  );
  return NextResponse.json({ ok: true });
}
