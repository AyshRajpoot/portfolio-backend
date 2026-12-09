import crypto from "node:crypto";
import { env } from "../config/env.js";

// AES-256-GCM: credentials remain usable by the server but are never stored as
// readable SMTP/API secrets in MongoDB.
const key = crypto.createHash("sha256").update(env.sessionSecret).digest();

export function encryptSecret(value) {
  if (!value) return "";
  if (String(value).startsWith("enc:v1:")) return String(value);
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(String(value), "utf8"), cipher.final()]);
  return `enc:v1:${iv.toString("base64url")}:${cipher.getAuthTag().toString("base64url")}:${encrypted.toString("base64url")}`;
}

export function decryptSecret(value) {
  if (!value) return "";
  if (!String(value).startsWith("enc:v1:")) return String(value); // legacy/plain env value; migrate on next save
  try {
    const [, , ivText, tagText, dataText] = String(value).split(":");
    const decipher = crypto.createDecipheriv("aes-256-gcm", key, Buffer.from(ivText, "base64url"));
    decipher.setAuthTag(Buffer.from(tagText, "base64url"));
    return Buffer.concat([decipher.update(Buffer.from(dataText, "base64url")), decipher.final()]).toString("utf8");
  } catch {
    return "";
  }
}
