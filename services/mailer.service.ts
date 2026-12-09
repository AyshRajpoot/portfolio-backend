import nodemailer from "nodemailer";
import { getSmtpConfig } from "@backend/seed";

// ─── Mailer service — SMTP settings DB se aati hain (admin panel se manage) ───

export interface MailInput {
  to: string;
  subject: string;
  html: string;
  replyTo?: string;
}

export function isSmtpConfigured(smtp: Awaited<ReturnType<typeof getSmtpConfig>>): boolean {
  return !!smtp.host && !!smtp.user && !!smtp.pass;
}

export async function sendMail(input: MailInput): Promise<{ sent: boolean; error?: string }> {
  const smtp = await getSmtpConfig();
  if (!isSmtpConfigured(smtp)) {
    return { sent: false, error: "SMTP configured nahi hai — Settings > Mail Configuration me detail add karein" };
  }

  try {
    const transporter = nodemailer.createTransport({
      host: smtp.host,
      port: smtp.port,
      secure: smtp.secure,
      auth: { user: smtp.user, pass: smtp.pass },
    });

    await transporter.sendMail({
      from: `"${smtp.fromName}" <${smtp.fromEmail || smtp.user}>`,
      to: input.to,
      subject: input.subject,
      html: input.html,
      replyTo: input.replyTo,
    });

    return { sent: true };
  } catch (e) {
    return { sent: false, error: e instanceof Error ? e.message : "Mail send failed" };
  }
}

/** Contact form notification ka HTML template. */
export function contactNotificationHtml(m: {
  name: string; email: string; subject: string; message: string;
}): string {
  const row = (label: string, value: string) =>
    `<tr><td style="padding:8px 12px;font-weight:600;color:#334155;white-space:nowrap;vertical-align:top">${label}</td><td style="padding:8px 12px;color:#0f172a">${value}</td></tr>`;

  return `<div style="font-family:Arial,Helvetica,sans-serif;background:#f1f5f9;padding:24px">
  <div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e2e8f0">
    <div style="background:#0f172a;padding:16px 24px">
      <h2 style="color:#ffffff;margin:0;font-size:18px">Portfolio Contact — Naya Message</h2>
      <p style="color:#94a3b8;margin:4px 0 0;font-size:12px">Ayesha Portfolio contact form</p>
    </div>
    <table style="width:100%;border-collapse:collapse;font-size:14px">
      ${row("Name", m.name)}
      ${row("Email", `<a href="mailto:${m.email}" style="color:#2563eb">${m.email}</a>`)}
      ${row("Subject", m.subject || "—")}
      ${row("Message", m.message.replace(/\n/g, "<br/>"))}
    </table>
    <div style="padding:14px 24px;background:#f8fafc;border-top:1px solid #e2e8f0;color:#64748b;font-size:12px">
      Ye message portfolio ke contact form se aaya hai — admin panel &gt; Inbox me bhi saved hai.
    </div>
  </div>
</div>`;
}
