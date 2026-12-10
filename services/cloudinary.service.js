import crypto from "node:crypto";
import { SiteConfigModel } from "../models/site-config.model.js";
import { decryptSecret } from "./secret.service.js";
import { env } from "../config/env.js";

function cloudinaryPublicId(url) {
  if (!String(url).includes("res.cloudinary.com/")) return "";
  const match = String(url).match(/\/upload\/(?:[^/]+\/)*(?:v\d+\/)?(.+?)(?:\.[a-z0-9]+)?$/i);
  return match?.[1] || "";
}

export async function deleteCloudinaryAsset({ url, publicId = "" } = {}) {
  const id = publicId || cloudinaryPublicId(url);
  if (!id) return { skipped: true };

  const cfg = await SiteConfigModel.findById("main").lean();
  const cloud = cfg?.cloudinary ?? {};
  const cloudName = cloud.cloudName || env.cloudinary.cloudName;
  const apiKey = cloud.apiKey || env.cloudinary.apiKey;
  const apiSecret = decryptSecret(cloud.apiSecret) || env.cloudinary.apiSecret;
  if (!cloudName || !apiKey || !apiSecret) {
    return { skipped: true, error: "Cloudinary credentials unavailable" };
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const signature = crypto
    .createHash("sha1")
    .update(`public_id=${id}&timestamp=${timestamp}${apiSecret}`)
    .digest("hex");
  const body = new URLSearchParams({
    public_id: id,
    timestamp: String(timestamp),
    api_key: apiKey,
    signature,
  });
  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/destroy`,
    { method: "POST", body }
  );
  const result = await response.json().catch(() => ({}));
  if (!response.ok || result.result === "error") {
    throw new Error(result.error?.message || "Cloudinary delete failed");
  }
  return { deleted: result.result === "ok" || result.result === "not found", result: result.result };
}
