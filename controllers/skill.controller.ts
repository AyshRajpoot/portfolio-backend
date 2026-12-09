import { NextResponse } from "next/server";
import { connectDB } from "@backend/config/db";
import { ensureSeed } from "@backend/seed";
import { SkillCategoryModel } from "@backend/models/skill.model";
import type { TagItem } from "@/lib/types";

// ─── Skills controller (CRUD + reorder) ───

export async function createSkill(body: Record<string, unknown>) {
  await ensureSeed();
  if (!body.title || typeof body.title !== "string") {
    return NextResponse.json({ error: "Category title required" }, { status: 400 });
  }
  const last = await SkillCategoryModel.findOne().sort({ order: "desc" });
  const created = await SkillCategoryModel.create({
    icon: String(body.icon ?? "fa-solid fa-code"),
    title: body.title,
    tags: Array.isArray(body.tags) ? body.tags : [],
    order: (last?.order ?? -1) + 1,
  });
  return NextResponse.json({ ok: true, id: String(created._id) });
}

export async function updateSkill(id: string, body: Record<string, unknown>) {
  await ensureSeed();
  const s = await SkillCategoryModel.findById(id);
  if (!s) return NextResponse.json({ error: "Skill category not found" }, { status: 404 });

  if (body.icon !== undefined) s.icon = String(body.icon);
  if (body.title !== undefined) s.title = String(body.title);
  if (Array.isArray(body.tags)) s.tags = body.tags as TagItem[];

  await s.save();
  return NextResponse.json({ ok: true });
}

export async function deleteSkill(id: string) {
  await ensureSeed();
  const res = await SkillCategoryModel.deleteOne({ _id: id });
  if (res.deletedCount === 0) {
    return NextResponse.json({ error: "Skill category not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}

export async function reorderSkills(ids: string[]) {
  await connectDB();
  for (let i = 0; i < ids.length; i++) {
    await SkillCategoryModel.updateOne({ _id: ids[i] }, { $set: { order: i } });
  }
  return NextResponse.json({ ok: true });
}
