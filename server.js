import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { env } from "./config/env.js";
import { connectDB } from "./config/db.js";
import { ensureSeed } from "./seed/index.js";
import apiRoutes from "./routes/index.js";
import { getSession } from "./services/auth.service.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = express();

app.disable("x-powered-by");
// Caddy / reverse proxies ke peeche correct IP + protocol.
app.set("trust proxy", 1);

// ─── security headers ───
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  next();
});

// ─── middleware ───
// Local previews may submit public visits without access to private APIs.
const previewOrigins = [...env.corsOrigins, /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/];
app.use(cors((req, done) => {
  if (req.path === "/api/analytics/track") {
    return done(null, { origin: previewOrigins, methods: ["POST"], allowedHeaders: ["Content-Type"] });
  }
  done(null, { origin: env.corsOrigins.length ? env.corsOrigins : false, credentials: true });
}));
app.use(express.json({ limit: "15mb" }));
app.use(cookieParser());

// Admin API responses are private: no cache, no indexing.
app.use("/api/admin", (req, res, next) => {
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, private");
  res.setHeader("Pragma", "no-cache");
  res.setHeader("X-Robots-Tag", "noindex, nofollow, noarchive");
  res.setHeader("Vary", "Cookie, Authorization");
  next();
});

// ─── API routes (/api/*) ───
app.use("/api", apiRoutes);

app.get("/", (_req, res) => {
  res.status(200).json({
    ok: true,
    service: "portfolio-backend",
    message: "API is running",
    health: "/api/health",
  });
});

// ─── production: React frontend ka build serve karo (frontend/dist) ───
const dist = path.resolve(__dirname, "../frontend/dist");
if (fs.existsSync(dist)) {
  const indexFile = path.join(dist, "index.html");
  const adminLoginFile = path.join(dist, "admin-login.html");

  // Admin pages are gated at the server: only a valid admin token/cookie gets
  // the React admin app. Everyone else gets the standalone login page — no
  // admin UI, no admin data, no admin bundle.
  app.get(["/admin", "/admin/*"], async (req, res) => {
    res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, private");
    res.setHeader("Pragma", "no-cache");
    res.setHeader("X-Robots-Tag", "noindex, nofollow, noarchive");
    res.setHeader("Vary", "Cookie, Authorization");

    let authed = false;
    try {
      authed = !!(await getSession(req));
    } catch {
      authed = false;
    }

    if (authed) {
      if (req.path === "/admin/login") return res.redirect(302, "/admin");
      return res.sendFile(indexFile);
    }

    if (fs.existsSync(adminLoginFile)) return res.sendFile(adminLoginFile);

    // Fallback if the static login page is missing.
    return res.status(401).type("html").send(
      "<!doctype html><meta name=\"robots\" content=\"noindex\"><title>Admin Login</title>" +
        "<p style=\"font-family:system-ui;padding:2rem\">Admin login is required. " +
        "<a href=\"/admin\">Open the login page</a>.</p>"
    );
  });

  // The lazy admin bundle is private too — never hand it to an anonymous
  // visitor. Portfolio assets (including the shared CSS) stay public.
  app.get(/^\/assets\/AdminSection-.*\.js$/, async (req, res, next) => {
    try {
      if (await getSession(req)) return next();
    } catch {
      /* treat as unauthenticated */
    }
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("X-Robots-Tag", "noindex, nofollow, noarchive");
    return res.status(404).end();
  });

  app.use(express.static(dist, { index: false }));

  // SPA fallback — /api ke ilawa sab routes index.html
  app.use((req, res, next) => {
    if (req.method === "GET" && !req.path.startsWith("/api")) {
      return res.sendFile(indexFile);
    }
    next();
  });

  console.log("[backend] serving frontend build from", dist);
}

// ─── 404 (unknown API route) ───
app.use("/api", (req, res) => res.status(404).json({ error: "Not found" }));

// ─── error handler ───
app.use((err, req, res, next) => {
  console.error("[backend] error:", err.message);
  if (res.headersSent) return next(err);
  res.status(err.status || 500).json({ error: err.message || "Server error" });
});

export default app;

// Vercel functions connect lazily from the request controllers. Local server
// startup can still warm the database and seed it once.
if (!process.env.VERCEL) {
  connectDB()
    .then(async () => {
      await ensureSeed();
      console.log("[backend] MongoDB connected + seeded");
    })
    .catch((err) => {
      console.error("[backend] MongoDB connection failed:", err.message);
      process.exit(1);
    });
}

if (!process.env.VERCEL) {
  app.listen(env.port, () => {
    console.log(`[backend] Express API running on http://localhost:${env.port}`);
  });
}
