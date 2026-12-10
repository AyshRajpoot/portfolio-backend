import {
  SESSION_COOKIE,
  verifyCredentials,
  getAdminUser,
  hashPassword,
  createSession,
  setSessionCookie,
  clearSessionCookie,
  getRequestTokens,
  getRequestToken,
  revokeSession,
  revokeAllSessions,
  getAuthContext,
  requestIp,
  requestUserAgent,
  upgradePasswordHash,
} from "../services/auth.service.js";
import { AdminAuditLogModel } from "../models/admin-audit-log.model.js";
import { AdminLoginThrottleModel } from "../models/admin-login-throttle.model.js";

// ─── Auth controller — token sessions, login throttling, audit trail ───

const MAX_ATTEMPTS = 5;
const LOCK_MINUTES = 5;

async function getThrottle(req) {
  const ip = requestIp(req) || "unknown";
  const entry = await AdminLoginThrottleModel.findOne({ ip }).lean();
  const now = Date.now();
  if (entry?.lockedUntil && new Date(entry.lockedUntil).getTime() > now) {
    return {
      ok: false,
      ip,
      retry: Math.max(1, Math.ceil((new Date(entry.lockedUntil).getTime() - now) / 1000)),
    };
  }
  return { ok: true, ip, entry };
}

async function recordFailure(ip) {
  const now = new Date();
  const entry = await AdminLoginThrottleModel.findOne({ ip });
  if (!entry) {
    await AdminLoginThrottleModel.create({ ip, failures: 1, updatedAt: now });
    return { locked: false, remaining: MAX_ATTEMPTS - 1 };
  }

  entry.failures += 1;
  entry.updatedAt = now;
  if (entry.failures >= MAX_ATTEMPTS) {
    const minutes = LOCK_MINUTES * (entry.lockLevel + 1);
    entry.lockLevel += 1;
    entry.failures = 0;
    entry.lockedUntil = new Date(Date.now() + minutes * 60 * 1000);
    await entry.save();
    return { locked: true, minutes, retry: minutes * 60 };
  }
  await entry.save();
  return { locked: false, remaining: MAX_ATTEMPTS - entry.failures };
}

async function resetFailures(ip) {
  await AdminLoginThrottleModel.deleteOne({ ip });
}

async function audit(action, req, meta = {}) {
  try {
    await AdminAuditLogModel.create({
      action,
      adminId: "main",
      ip: requestIp(req),
      userAgent: requestUserAgent(req),
      meta,
    });
  } catch {
    // Audit logging must never break authentication.
  }
}

export async function login(req, res) {
  try {
    const throttle = await getThrottle(req);
    if (!throttle.ok) {
      res.setHeader("Retry-After", String(throttle.retry));
      return res.status(429).json({
        error: "Too many incorrect attempts. Your IP is temporarily blocked.",
        retry: throttle.retry,
      });
    }

    const { email, password } = req.body ?? {};
    if (!email || !password || typeof email !== "string" || typeof password !== "string") {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const ok = await verifyCredentials(email, password);
    if (!ok) {
      const failure = await recordFailure(throttle.ip);
      await audit("login.failed", req, { email: String(email).trim().toLowerCase() });
      if (failure.locked) {
        res.setHeader("Retry-After", String(failure.retry));
        return res.status(429).json({
          error: `Five incorrect attempts. Your IP is blocked for ${failure.minutes} minutes.`,
          retry: failure.retry,
        });
      }
      return res.status(401).json({
        error: "Incorrect email or password",
        remaining: failure.remaining,
      });
    }

    await resetFailures(throttle.ip);
    await upgradePasswordHash(password);

    const user = await getAdminUser();
    const session = await createSession(req, String(user._id));
    setSessionCookie(req, res, session.token, session.expiresAt);
    await audit("login.success", req);

    res.json({
      ok: true,
      token: session.token,
      expiresAt: session.expiresAt.toISOString(),
      admin: { username: user.username, email: user.email },
    });
  } catch (e) {
    console.error("[auth] login failed:", e instanceof Error ? e.message : e);
    res.status(500).json({ error: "Login failed" });
  }
}

export async function logout(req, res) {
  try {
    // Revoke every token this request carries (Bearer, header and cookie).
    for (const token of getRequestTokens(req)) {
      await revokeSession(token);
    }
    clearSessionCookie(res);
    await audit("logout", req);
    res.json({ ok: true });
  } catch {
    clearSessionCookie(res);
    res.json({ ok: true });
  }
}

export async function session(req, res) {
  try {
    const ctx = await getAuthContext(req);
    if (!ctx) return res.json({ authenticated: false });
    res.json({
      authenticated: true,
      admin: ctx.admin,
      expiresAt: ctx.session.expiresAt
        ? new Date(ctx.session.expiresAt).toISOString()
        : null,
      static: !!ctx.session.static,
    });
  } catch {
    res.json({ authenticated: false });
  }
}

export async function changePassword(req, res) {
  try {
    const { current, next } = req.body ?? {};
    if (!current || !next || typeof current !== "string" || typeof next !== "string") {
      return res.status(400).json({ error: "Current and new password are required" });
    }
    if (String(next).length < 8) {
      return res.status(400).json({ error: "New password must be at least 8 characters" });
    }

    const ok = await verifyPassword(current);
    if (!ok) {
      return res.status(401).json({ error: "Current password is incorrect" });
    }

    const user = await getAdminUser();
    user.password = hashPassword(next);
    await user.save();

    // Invalidate every existing session, then issue a fresh token so this
    // device stays signed in. Other devices must log in again.
    await revokeAllSessions(String(user._id));
    const session = await createSession(req, String(user._id));
    setSessionCookie(req, res, session.token, session.expiresAt);
    await audit("password.changed", req);

    res.json({
      ok: true,
      token: session.token,
      expiresAt: session.expiresAt.toISOString(),
    });
  } catch {
    res.status(500).json({ error: "Invalid request" });
  }
}

export { SESSION_COOKIE };
