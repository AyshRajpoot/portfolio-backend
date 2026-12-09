import crypto from "node:crypto";
import { env } from "../config/env.js";

// ─── Credential encryption — AES-256-GCM for SMTP / Cloudinary secrets ───
// Format: enc:v2:<keyId>:<iv>:<authTag>:<ciphertext>  (all binary parts base64url)
// Legacy `enc:v1:` values (encrypted with SESSION_SECRET) are still decryptable and
// are re-encrypted with the dedicated key the next time they are saved.

const KEY_VERSION = "1";

function deriveKey(secret) {
  return crypto.createHash("sha256").update(String(secret)).digest();
}

const primaryKey = deriveKey(env.credentialKey || env.sessionSecret);
const legacyKey = deriveKey(env.sessionSecret);

function encryptWith(key, value) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(String(value), "utf8"), cipher.final()]);
  return {
    iv: iv.toString("base64url"),
    tag: cipher.getAuthTag().toString("base64url"),
    data: encrypted.toString("base64url"),
  };
}

function decryptWith(key, ivText, tagText, dataText) {
  const decipher = crypto.createDecipheriv("aes-256-gcm", key, Buffer.from(ivText, "base64url"));
  decipher.setAuthTag(Buffer.from(tagText, "base64url"));
  return Buffer.concat([
    decipher.update(Buffer.from(dataText, "base64url")),
    decipher.final(),
  ]).toString("utf8");
}

/** Encrypt a secret for storage. Already-encrypted values are returned unchanged. */
export function encryptSecret(value) {
  if (!value) return "";
  const text = String(value);
  if (text.startsWith("enc:v1:") || text.startsWith("enc:v2:")) return text;
  const { iv, tag, data } = encryptWith(primaryKey, text);
  return `enc:v2:${KEY_VERSION}:${iv}:${tag}:${data}`;
}

/** Decrypt a stored secret. Supports both the current v2 format and legacy v1. */
export function decryptSecret(value) {
  if (!value) return "";
  const text = String(value);
  try {
    if (text.startsWith("enc:v2:")) {
      const [, , , iv, tag, data] = text.split(":");
      return decryptWith(primaryKey, iv, tag, data);
    }
    if (text.startsWith("enc:v1:")) {
      const [, , iv, tag, data] = text.split(":");
      return decryptWith(legacyKey, iv, tag, data);
    }
    // Plain value (e.g. env fallback) — pass through.
    return text;
  } catch {
    return "";
  }
}

/** Never send a real secret to the browser. */
export function maskSecret(value) {
  return value ? "••••••••" : "";
}

export function isMaskedSecret(value) {
  return typeof value === "string" && value.startsWith("••••");
}

/** Constant-time comparison for short strings. */
export function safeEqual(a, b) {
  const left = Buffer.from(String(a));
  const right = Buffer.from(String(b));
  if (left.length !== right.length) return false;
  return crypto.timingSafeEqual(left, right);
}
