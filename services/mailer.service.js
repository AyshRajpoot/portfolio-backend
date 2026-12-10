import nodemailer from "nodemailer";
import { getSmtpConfig } from "../seed/index.js";

// ─── Mailer service — SMTP settings DB se aati hain (admin panel se manage) ───

export function isSmtpConfigured(smtp) {
  return !!smtp.host && !!smtp.user && !!smtp.pass;
}

export async function sendMail(input) {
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

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function emailShell({ eyebrow, title, subtitle, content, footer = "Ayesha Portfolio · Secure notification" }) {
  return `<!doctype html>
<html><body style="margin:0;background:#eef2f7;font-family:Arial,Helvetica,sans-serif;color:#172033">
  <div style="padding:32px 14px">
    <div style="max-width:620px;margin:0 auto;background:#ffffff;border:1px solid #dbe3ef;border-radius:20px;overflow:hidden;box-shadow:0 12px 36px rgba(15,23,42,.08)">
      <div style="padding:28px 32px;background:linear-gradient(135deg,#111c35,#263f78)">
        <div style="display:inline-block;padding:6px 10px;border:1px solid rgba(255,255,255,.25);border-radius:999px;color:#cbd9ff;font-size:11px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase">${eyebrow}</div>
        <h1 style="margin:16px 0 6px;color:#ffffff;font-size:26px;line-height:1.2">${title}</h1>
        <p style="margin:0;color:#b9c8e8;font-size:14px;line-height:1.6">${subtitle}</p>
      </div>
      <div style="padding:30px 32px">${content}</div>
      <div style="padding:18px 32px;background:#f8fafc;border-top:1px solid #e8edf4;color:#718096;font-size:12px;line-height:1.6">${footer}</div>
    </div>
  </div>
</body></html>`;
}

/** Contact form notification ka HTML template. */
export function contactNotificationHtml(m) {
  const name = escapeHtml(m.name);
  const email = escapeHtml(m.email);
  const subject = escapeHtml(m.subject || "No subject");
  const message = escapeHtml(m.message).replace(/\r?\n/g, "<br>");
  const content = `
    <div style="margin-bottom:24px;padding:16px 18px;background:#f0f5ff;border:1px solid #d8e4ff;border-radius:14px">
      <div style="color:#64748b;font-size:11px;font-weight:700;letter-spacing:1px;text-transform:uppercase">New enquiry</div>
      <div style="margin-top:6px;color:#172554;font-size:18px;font-weight:700">${subject}</div>
    </div>
    <table role="presentation" style="width:100%;border-collapse:collapse;font-size:14px">
      <tr><td style="width:90px;padding:8px 0;color:#718096;font-weight:700;vertical-align:top">From</td><td style="padding:8px 0;color:#172033;font-weight:600">${name}</td></tr>
      <tr><td style="padding:8px 0;color:#718096;font-weight:700;vertical-align:top">Email</td><td style="padding:8px 0"><a href="mailto:${email}" style="color:#2563eb;text-decoration:none">${email}</a></td></tr>
    </table>
    <div style="margin-top:22px;padding:18px;background:#f8fafc;border-left:4px solid #4d9fff;border-radius:10px;color:#334155;font-size:15px;line-height:1.75">${message}</div>
    <a href="mailto:${email}?subject=Re%3A%20${encodeURIComponent(m.subject || "Your portfolio enquiry")}" style="display:inline-block;margin-top:24px;padding:12px 18px;background:#2563eb;border-radius:10px;color:#ffffff;font-size:13px;font-weight:700;text-decoration:none">Reply to ${name}</a>`;
  return emailShell({
    eyebrow: "Portfolio inbox",
    title: "You have a new message",
    subtitle: "Someone submitted the contact form on your portfolio.",
    content,
    footer: "Saved automatically in Admin Panel → Contact Messages · Ayesha Portfolio",
  });
}

export function testEmailHtml(address) {
  return emailShell({
    eyebrow: "System check",
    title: "SMTP is working",
    subtitle: "Your portfolio email configuration is ready to deliver notifications.",
    content: `
      <div style="padding:18px;background:#ecfdf5;border:1px solid #bbf7d0;border-radius:14px;color:#166534;font-size:15px;line-height:1.7">
        <strong style="display:block;margin-bottom:4px;font-size:17px">Configuration verified ✓</strong>
        Contact form notifications will be delivered to <strong>${escapeHtml(address)}</strong>.
      </div>
      <p style="margin:22px 0 0;color:#718096;font-size:13px;line-height:1.7">You can manage SMTP and notification settings from the admin panel.</p>`,
  });
}
