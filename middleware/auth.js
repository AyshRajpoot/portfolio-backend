import { getSession } from "../services/auth.service.js";

// ─── Auth middleware — sirf valid admin token/cookie wale request aage jate hain ───

export async function requireAuth(req, res, next) {
  try {
    const session = await getSession(req);
    if (!session) {
      res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, private");
      res.setHeader("Pragma", "no-cache");
      res.setHeader("X-Robots-Tag", "noindex, nofollow, noarchive");
      return res.status(401).json({ error: "Unauthorized" });
    }
    req.adminSession = session;
    next();
  } catch {
    res.status(500).json({ error: "Auth check failed" });
  }
}

/**
 * Admin responses (HTML + JSON) must never be cached, indexed or embedded by
 * another origin. Used by the admin page gate and /api/admin routes.
 */
export function adminNoStore(req, res, next) {
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, private");
  res.setHeader("Pragma", "no-cache");
  res.setHeader("X-Robots-Tag", "noindex, nofollow, noarchive");
  res.setHeader("Vary", "Cookie, Authorization");
  next();
}
