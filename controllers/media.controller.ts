import { NextResponse } from "next/server";
import { ensureSeed } from "@backend/seed";
import { MediaModel } from "@backend/models/media.model";

// ─── Media controller (upload / list / delete / serve) ───

const MAX_SIZE = 10 * 1024 * 1024; // 10MB

export async function listMedia() {
  await ensureSeed();
  const rows = await MediaModel.find()
    .sort({ createdAt: "desc" })
    .select("-data")
    .lean();

  return NextResponse.json({
    items: rows.map((m) => ({
      id: String(m._id),
      filename: m.filename,
      mimetype: m.mimetype,
      size: m.size,
      url: `/api/media/${m._id}`,
    })),
  });
}

export async function uploadMedia(file: File) {
  if (!file) {
    return NextResponse.json({ error: "File required" }, { status: 400 });
  }
  if (file.size > MAX_SIZE) {
    return NextResponse.json({ error: "File 10MB se choti honi chahiye" }, { status: 413 });
  }
  await ensureSeed();

  const buf = Buffer.from(await file.arrayBuffer());
  const created = await MediaModel.create({
    filename: file.name || "upload",
    mimetype: file.type || "application/octet-stream",
    size: file.size,
    data: buf.toString("base64"),
  });

  return NextResponse.json({
    ok: true,
    id: String(created._id),
    url: `/api/media/${created._id}`,
  });
}

export async function deleteMedia(id: string) {
  await ensureSeed();
  const res = await MediaModel.deleteOne({ _id: id });
  if (res.deletedCount === 0) {
    return NextResponse.json({ error: "Media not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}

export async function serveMedia(id: string, download: boolean) {
  const m = await MediaModel.findById(id);
  if (!m) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const buf = Buffer.from(m.data, "base64");
  const headers: Record<string, string> = {
    "Content-Type": m.mimetype,
    "Content-Length": String(buf.length),
    "Cache-Control": "public, max-age=31536000, immutable",
  };
  if (download) {
    headers["Content-Disposition"] = `attachment; filename="${m.filename.replace(/"/g, "")}"`;
  }
  return new NextResponse(new Uint8Array(buf), { status: 200, headers });
}
