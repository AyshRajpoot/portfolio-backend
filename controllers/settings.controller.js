import { ensureSeed, getSmtpConfig } from "../seed/index.js";
import { SiteConfigModel } from "../models/site-config.model.js";
import { sendMail } from "../services/mailer.service.js";
import { DEFAULT_ADMIN_THEME } from "../seed/defaults.js";
import { encryptSecret, decryptSecret } from "../services/secret.service.js";
import { env } from "../config/env.js";

// ─── Settings controller — admin theme (legacy) + SMTP mail configuration ───

export async function getSettings(req, res) {
  await ensureSeed();
  const cfg = await SiteConfigModel.findById("main").lean();
  const adminTheme = cfg?.adminTheme ?? DEFAULT_ADMIN_THEME;
  const smtp = await getSmtpConfig();
  const configured = !!(smtp.host && smtp.user && smtp.pass);
  const cloudinary = cfg?.cloudinary ?? {};
  const cloudinaryConfigured = !!(
    (cloudinary.cloudName || env.cloudinary.cloudName) &&
    (cloudinary.apiKey || env.cloudinary.apiKey) &&
    (cloudinary.apiSecret || env.cloudinary.apiSecret)
  );

  res.json({
    adminTheme,
    // Never send stored credentials back to the browser. The form is always
    // intentionally blank; tests use the server-side encrypted values.
    smtp: { host: "", port: 0, secure: false, user: "", pass: "", fromName: "", fromEmail: "", notifyEmail: "" },
    smtpConfigured: configured,
    cloudinary: { cloudName: "", apiKey: "", apiSecret: "" },
    cloudinaryConfigured,
  });
}

export async function updateSettings(req, res) {
  try {
    await ensureSeed();
    const body = req.body ?? {};
    const cfg = await SiteConfigModel.findById("main");
    if (!cfg) return res.status(404).json({ error: "Config not found" });

    // admin theme (legacy support)
    if (body.adminTheme && typeof body.adminTheme === "object") {
      const t = body.adminTheme;
      cfg.adminTheme = {
        accent: String(t.accent ?? cfg.adminTheme?.accent ?? "#7c5cff"),
        accentDark: String(t.accentDark ?? cfg.adminTheme?.accentDark ?? "#6244e0"),
        preset: String(t.preset ?? cfg.adminTheme?.preset ?? "Violet"),
      };
      cfg.markModified("adminTheme");
    }

    // smtp — pass sirf tab overwrite karo jab naya value diya ho (masked skip hota hai)
    if (body.smtp && typeof body.smtp === "object") {
      const s = body.smtp;
      const current = cfg.smtp ?? {};
      cfg.smtp = {
        host: String(s.host || current.host || ""),
        port: Number(s.port ?? current.port ?? 587) || 587,
        secure: typeof s.secure === "boolean" ? s.secure : !!current.secure,
        user: String(s.user || current.user || ""),
        pass: !s.pass || s.pass === "••••••••" ? String(current.pass ?? "") : encryptSecret(String(s.pass)),
        fromName: String(s.fromName || current.fromName || ""),
        fromEmail: String(s.fromEmail || current.fromEmail || ""),
        notifyEmail: String(s.notifyEmail || current.notifyEmail || ""),
      };
      cfg.markModified("smtp");
    }

    if (body.cloudinary && typeof body.cloudinary === "object") {
      const c = body.cloudinary;
      const current = cfg.cloudinary ?? {};
      cfg.cloudinary = {
        cloudName: String(c.cloudName || current.cloudName || ""),
        apiKey: String(c.apiKey || current.apiKey || ""),
        apiSecret: !c.apiSecret || c.apiSecret === "••••••••" ? String(current.apiSecret ?? "") : encryptSecret(String(c.apiSecret)),
      };
      cfg.markModified("cloudinary");
    }

    await cfg.save();
    res.json({ ok: true });
  } catch {
    res.status(500).json({ error: "Settings update failed" });
  }
}

/** Test email — SMTP settings se notify email pe ek test mail bhejta hai. */
export async function sendTestEmail(req, res) {
  const smtp = await getSmtpConfig();
  if (!smtp.host || !smtp.user || !smtp.pass) {
    return res.status(400).json({ ok: false, error: "SMTP configured nahi hai — host, user aur pass bharein" });
  }
  const result = await sendMail({
    to: smtp.notifyEmail || smtp.user,
    subject: "Portfolio Admin — Test Email",
    html: `<div style="font-family:Arial,sans-serif;padding:24px">
      <h2 style="color:#0f172a">Test email chal gaya ✓</h2>
      <p style="color:#475569">Aapki SMTP configuration sahi kaam kar rahi hai.</p>
      <p style="color:#94a3b8;font-size:13px">Ab se portfolio ke contact form ki har submission isi address pe aayegi: <b>${smtp.notifyEmail}</b></p>
    </div>`,
  });

  if (!result.sent) {
    return res.status(400).json({ ok: false, error: result.error });
  }
  res.json({ ok: true });
}

/** Cloudinary credentials test — read-only API request, no upload performed. */
export async function testCloudinary(req, res) {
  try {
    await ensureSeed();
    const cfg = await SiteConfigModel.findById("main").lean();
    const c = cfg?.cloudinary ?? {};
    const supplied = req.body?.cloudinary ?? {};
    const cloudName = supplied.cloudName || c.cloudName || env.cloudinary.cloudName;
    const apiKey = supplied.apiKey || c.apiKey || env.cloudinary.apiKey;
    const secret = supplied.apiSecret && supplied.apiSecret !== "••••••••" ? supplied.apiSecret : (decryptSecret(c.apiSecret) || env.cloudinary.apiSecret);
    if (!cloudName || !apiKey || !secret) return res.status(400).json({ ok: false, error: "Cloudinary cloud name, API key and API secret are required." });
    const auth = Buffer.from(`${apiKey}:${secret}`).toString("base64");
    const response = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/resources/image`, { headers: { Authorization: `Basic ${auth}` } });
    if (!response.ok) return res.status(400).json({ ok: false, error: "Cloudinary rejected these credentials." });
    res.json({ ok: true, message: "Cloudinary credentials are valid." });
  } catch (e) { res.status(400).json({ ok: false, error: e instanceof Error ? e.message : "Cloudinary test failed" }); }
}
