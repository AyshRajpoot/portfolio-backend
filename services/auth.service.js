import {
  createHash, randomBytes, scryptSync, timingSafeEqual,
} from "node:crypto";
import { connectDB } from "../config/db.js";
import { env } from "../config/env.js";
import { AdminUserModel } from "../models/admin-user.model.js";
import { AdminSessionModel } from "../models/admin-session.model.js";

// ─── Auth service — scrypt password + server-side admin session tokens ───
//
// Password:
//   New hashes use scrypt (`scrypt$<salt>$<hash>`). Legacy sha256 hashes
//   (`sha256(sessionSecret:password)`) still verify and are upgraded to
//   scrypt automatically after a successful login.
//
// Session token:
//   Login creates a random 256-bit token. Only its SHA-256 hash is stored in
//   MongoDB (AdminSession collection, TTL-expired). The raw token is sent as
//   an httpOnly cookie AND returned in the login JSON so API/automation
//   clients can use `Authorization: Bearer <token>`.
//
// Nothing here trusts a deterministic token derived from the password — every
// login gets its own revocable session.

export const SESSION_COOKIE = "pf_session";
export const ADMIN_TOKEN_HEADER = "x-admin-token";

const SCRYPT_PREFIX = "scrypt";
const SCRYPT_KEYLEN = 64;
const SCRYPT_OPTS = { N: 16384, r: 8, p: 1 };

/** Constant-time string compare that is safe for different lengths. */
function safeEqual(a, b) {
  const left = Buffer.from(String(a));
  const right = Buffer.from(String(b));
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

// ─── password hashing ───

export function hashPassword(pw) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(String(pw), salt, SCRYPT_KEYLEN, SCRYPT_OPTS).toString("hex");
  return `${SCRYPT_PREFIX}$${salt}$${hash}`;
}

/** Verify a password against the current scrypt hash or the legacy sha256 hash. */
export function verifyPasswordHash(pw, stored) {
  const value = String(stored || "");
  if (!value) return false;

  if (value.startsWith(`${SCRYPT_PREFIX}$`)) {
    const [, salt, hash] = value.split("$");
    if (!salt || !hash) return false;
    try {
      const candidate = scryptSync(String(pw), salt, SCRYPT_KEYLEN, SCRYPT_OPTS).toString("hex");
      return safeEqual(candidate, hash);
    } catch {
      return false;
    }
  }

  // Legacy format used before token sessions.
  const legacy = createHash("sha256")
    .update(`${env.sessionSecret}:${pw}`)
    .digest("hex");
  return safeEqual(legacy, value);
}

export function passwordNeedsRehash(stored) {
  return !String(stored || "").startsWith(`${SCRYPT_PREFIX}$`);
}

// ─── admin user ───

/** Admin user laao (pehli run pe default ban jata hai). */
export async function getAdminUser() {
  await connectDB();
  let user = await AdminUserModel.findById("main");
  if (!user) {
    user = await AdminUserModel.create({
      _id: "main",
      username: env.adminUsername,
      email: env.adminEmail,
      password: hashPassword(env.adminDefaultPassword),
    });
  } else if (!user.email) {
    // Backfill for databases created before email+password login existed.
    user.email = env.adminEmail;
    await user.save();
  }
  return user;
}

export function normalizeEmail(value) {
  return String(value || "").trim().toLowerCase();
}

/** Email AND password are both required — a password alone never logs in. */
export async function verifyCredentials(email, pw) {
  const user = await getAdminUser();
  const expected = normalizeEmail(user.email || env.adminEmail);
  if (!expected || !safeEqual(normalizeEmail(email), expected)) return false;
  return verifyPasswordHash(pw, user.password);
}

export async function verifyPassword(pw) {
  const user = await getAdminUser();
  return verifyPasswordHash(pw, user.password);
}

/** Upgrade a legacy sha256 hash to scrypt after a successful login. */
export async function upgradePasswordHash(pw) {
  const user = await getAdminUser();
  if (!passwordNeedsRehash(user.password)) return false;
  user.password = hashPassword(pw);
  await user.save();
  return true;
}

// ─── session tokens ───

export function hashToken(token) {
  return createHash("sha256").update(String(token)).digest("hex");
}

function newToken() {
  return randomBytes(32).toString("base64url");
}

export function requestIp(req) {
  return String(req?.ip || req?.headers?.["x-forwarded-for"] || "")
    .split(",")[0]
    .trim();
}

export function requestUserAgent(req) {
  return String(req?.headers?.["user-agent"] || "").slice(0, 512);
}


/** Create a server-side session and return the raw token (never persisted). */
export async function createSession(req, adminId = "main") {
  await connectDB();
  const token = newToken();
  const expiresAt = new Date(Date.now() + env.sessionTtlMs);
  await AdminSessionModel.create({
    tokenHash: hashToken(token),
    adminId: String(adminId),
    expiresAt,
    ip: requestIp(req),
    userAgent: requestUserAgent(req),
    lastSeenAt: new Date(),
  });
  return { token, expiresAt };
}

/**
 * Every token the request carries, most explicit first.
 * A stale Bearer token never blocks a valid cookie session.
 */
export function getRequestTokens(req) {
  const tokens = [];
  const auth = String(req?.headers?.authorization || "");
  if (auth.toLowerCase().startsWith("bearer ")) {
    tokens.push(auth.slice(7).trim());
  }
  const headerToken = req?.headers?.[ADMIN_TOKEN_HEADER];
  if (headerToken) tokens.push(String(headerToken).trim());
  const cookieToken = req?.cookies?.[SESSION_COOKIE];
  if (cookieToken) tokens.push(String(cookieToken));
  return [...new Set(tokens.filter(Boolean))];
}

/** First token on the request (used for logout / diagnostics). */
export function getRequestToken(req) {
  return getRequestTokens(req)[0] || "";
}

/** Find a live session for any token on the request. */
export async function getSession(req) {
  const tokens = getRequestTokens(req);
  if (!tokens.length) return null;

  // Optional static automation token from .env (ADMIN_DEFAULT_TOKEN).
  // Empty by default — never a hard-coded backdoor.
  if (env.adminDefaultToken) {
    for (const token of tokens) {
      if (safeEqual(token, env.adminDefaultToken)) {
        return { static: true, adminId: "main", expiresAt: null, token };
      }
    }
  }

  await connectDB();
  for (const token of tokens) {
    const session = await AdminSessionModel.findOne({
      tokenHash: hashToken(token),
      revokedAt: null,
      expiresAt: { $gt: new Date() },
    }).lean();
    if (session) {
      // Best-effort activity timestamp (never block the request on it).
      AdminSessionModel.updateOne(
        { _id: session._id },
        { $set: { lastSeenAt: new Date() } }
      ).catch(() => {});
      return { ...session, token };
    }
  }
  return null;
}

export async function isAuthenticated(req) {
  return !!(await getSession(req));
}

export async function getAuthContext(req) {
  const session = await getSession(req);
  if (!session) return null;

  let admin = null;
  try {
    const user = await getAdminUser();
    admin = { id: String(user._id), username: user.username, email: user.email || "" };
  } catch {
    // A session stays valid even if reading the admin row briefly fails.
  }
  return { session, admin };
}

// ─── cookie helpers ───

function isHttps(req) {
  const forwarded = String(req?.headers?.["x-forwarded-proto"] || "")
    .split(",")[0]
    .trim();
  return !!(req?.secure || forwarded === "https");
}

export function setSessionCookie(req, res, token, expiresAt) {
  const maxAge = Math.max(0, new Date(expiresAt).getTime() - Date.now());
  res.cookie(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttps(req),
    path: "/",
    maxAge,
  });
}

export function clearSessionCookie(res) {
  res.clearCookie(SESSION_COOKIE, { path: "/" });
}

// ─── revocation ───

export async function revokeSession(token) {
  if (!token) return false;
  await connectDB();
  const result = await AdminSessionModel.updateOne(
    { tokenHash: hashToken(token), revokedAt: null },
    { $set: { revokedAt: new Date() } }
  );
  return result.modifiedCount > 0;
}

export async function revokeAllSessions(adminId = "main", exceptToken = "") {
  await connectDB();
  const filter = { adminId: String(adminId), revokedAt: null };
  if (exceptToken) filter.tokenHash = { $ne: hashToken(exceptToken) };
  const result = await AdminSessionModel.updateMany(filter, {
    $set: { revokedAt: new Date() },
  });
  return result.modifiedCount || 0;
}
