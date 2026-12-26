import { NextResponse } from "next/server";
import { connectDB } from "@backend/config/db";
import { ensureSeed } from "@backend/seed";
import { ProjectModel } from "@backend/models/project.model";
import type { LinkItem, SlideImage, TagItem } from "@/lib/types";

// ─── Projects controller (CRUD + reorder) ───

export async function createProject(body: Record<string, unknown>) {
  await ensureSeed();
  if (!body.title || typeof body.title !== "string") {
    return NextResponse.json({ error: "Project title required" }, { status: 400 });
  }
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
    order: (last?.order ?? -1) + 1,
  });
  return NextResponse.json({ ok: true, id: String(created._id) });
}

export async function updateProject(id: string, body: Record<string, unknown>) {
  await ensureSeed();
  const p = await ProjectModel.findById(id);
  if (!p) return NextResponse.json({ error: "Project not found" }, { status: 404 });

  const set = (k: string, fallback: string) =>
    body[k] !== undefined ? String(body[k]) : fallback;

  p.title = set("title", p.title);
  p.divider = set("divider", p.divider);
  p.badge = set("badge", p.badge);
  p.badgeIcon = set("badgeIcon", p.badgeIcon);
  p.icon = set("icon", p.icon);
  p.subtitle = set("subtitle", p.subtitle);
  p.description = set("description", p.description);
  if (Array.isArray(body.links)) p.links = body.links as LinkItem[];
  if (Array.isArray(body.tags)) p.tags = body.tags as TagItem[];
  if (Array.isArray(body.images)) p.images = body.images as SlideImage[];

  await p.save();
  return NextResponse.json({ ok: true });
}

export async function deleteProject(id: string) {
  await ensureSeed();
  const res = await ProjectModel.deleteOne({ _id: id });
  if (res.deletedCount === 0) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}

export async function reorderProjects(ids: string[]) {
  await connectDB();
  const result = await ProjectModel.bulkWrite(ids.map((id, order) => ({
    updateOne: { filter: { _id: id }, update: { $set: { order } } },
  })));
  if (result.matchedCount !== ids.length) return NextResponse.json({ error: "Project list changed" }, { status: 409 });
  return NextResponse.json({ ok: true });
}
