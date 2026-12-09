import { NextResponse } from "next/server";
import { ensureSeed, getSmtpConfig } from "@backend/seed";
import { SiteConfigModel } from "@backend/models/site-config.model";
import { sendMail } from "@backend/services/mailer.service";
import { DEFAULT_ADMIN_THEME } from "@backend/seed/defaults";
import type { AdminTheme, SmtpConfig } from "@/lib/types";

// ─── Settings controller — admin theme + SMTP mail configuration ───

export async function getSettings() {
  await ensureSeed();
  const cfg = await SiteConfigModel.findById("main").lean();
  const adminTheme: AdminTheme = cfg?.adminTheme ?? DEFAULT_ADMIN_THEME;
  const smtp = await getSmtpConfig();
  const configured = !!(smtp.host && smtp.user && smtp.pass);

  return NextResponse.json({
    adminTheme,
    smtp: { ...smtp, pass: smtp.pass ? "••••••••" : "" },
    smtpConfigured: configured,
  });
}

export async function updateSettings(body: Record<string, unknown>) {
  await ensureSeed();
  const cfg = await SiteConfigModel.findById("main");
  if (!cfg) return NextResponse.json({ error: "Config not found" }, { status: 404 });

  // admin theme
  if (body.adminTheme && typeof body.adminTheme === "object") {
    const t = body.adminTheme as Partial<AdminTheme>;
    cfg.adminTheme = {
      accent: String(t.accent ?? cfg.adminTheme.accent),
      accentDark: String(t.accentDark ?? cfg.adminTheme.accentDark),
      preset: String(t.preset ?? cfg.adminTheme.preset),
    };
    cfg.markModified("adminTheme");
  }

  // smtp — pass sirf tab overwrite karo jab naya value diya ho (masked skip hota hai)
  if (body.smtp && typeof body.smtp === "object") {
    const s = body.smtp as Partial<SmtpConfig>;
    const current = cfg.smtp ?? ({} as NonNullable<typeof cfg.smtp>);
    cfg.smtp = {
      host: String(s.host ?? current.host ?? ""),
      port: Number(s.port ?? current.port ?? 587) || 587,
      secure: typeof s.secure === "boolean" ? s.secure : !!current.secure,
      user: String(s.user ?? current.user ?? ""),
      pass: !s.pass || s.pass === "••••••••" ? String(current.pass ?? "") : String(s.pass),
      fromName: String(s.fromName ?? current.fromName ?? ""),
      fromEmail: String(s.fromEmail ?? current.fromEmail ?? ""),
      notifyEmail: String(s.notifyEmail ?? current.notifyEmail ?? ""),
    };
    cfg.markModified("smtp");
  }

  await cfg.save();
  return NextResponse.json({ ok: true });
}

/** Test email — SMTP settings se notify email pe ek test mail bhejta hai. */
export async function sendTestEmail() {
  const smtp = await getSmtpConfig();
  if (!smtp.host || !smtp.user || !smtp.pass) {
    return NextResponse.json(
      { ok: false, error: "SMTP configured nahi hai — host, user aur pass bharein" },
      { status: 400 }
    );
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
    return NextResponse.json({ ok: false, error: result.error }, { status: 400 });
  }
  return NextResponse.json({ ok: true });
}
