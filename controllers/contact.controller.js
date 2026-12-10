import { ensureSeed, getSmtpConfig } from "../seed/index.js";
import { ContactMessageModel } from "../models/contact-message.model.js";
import { sendMail, contactNotificationHtml, isSmtpConfigured } from "../services/mailer.service.js";

// ─── Contact controller — form submit (public) + inbox (admin) ───

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Portfolio contact form → DB save + email notification. */
export async function submitMessage(req, res) {
  try {
    await ensureSeed();
    const body = req.body ?? {};

    const name = String(body.name ?? "").trim();
    const email = String(body.email ?? "").trim();
    const subject = String(body.subject ?? "").trim();
    const message = String(body.message ?? "").trim();

    if (!name || !message) {
      return res.status(400).json({ error: "Name and message are required" });
    }
    if (!EMAIL_RE.test(email)) {
      return res.status(400).json({ error: "A valid email address is required" });
    }
    if (message.length > 5000) {
      return res.status(400).json({ error: "Message is too long (max 5000 chars)" });
    }

    // 1) DB save — hamesha
    const created = await ContactMessageModel.create({ name, email, subject, message });

    // 2) Email notification (agar SMTP configured ho)
    const smtp = await getSmtpConfig();
    let mailed = false;
    let mailError;
    if (isSmtpConfigured(smtp)) {
      const result = await sendMail({
        to: smtp.notifyEmail,
        replyTo: email,
        subject: `Portfolio Contact: ${subject || `New message from ${name}`}`,
        html: contactNotificationHtml({ name, email, subject, message }),
      });
      mailed = result.sent;
      mailError = result.error;
    } else {
      mailError = "SMTP not configured";
    }

    if (mailed) {
      await ContactMessageModel.updateOne({ _id: created._id }, { $set: { mailed: true } });
    }

    res.json({
      ok: true,
      saved: true,
      mailed,
      ...(mailed ? {} : { notice: "Message was saved, but the email could not be sent yet." }),
      ...(mailError && !mailed ? { mailError } : {}),
    });
  } catch {
    res.status(400).json({ error: "Invalid request" });
  }
}

/** Inbox list (admin). */
export async function listMessages(req, res) {
  await ensureSeed();
  const rows = await ContactMessageModel.find().sort({ createdAt: "desc" }).lean();
  const items = rows.map((m) => ({
    id: String(m._id),
    name: m.name,
    email: m.email,
    subject: m.subject,
    message: m.message,
    read: m.read,
    mailed: m.mailed,
    createdAt: new Date(m.createdAt).toISOString(),
  }));
  res.json({ items, unread: items.filter((i) => !i.read).length });
}

/** Single message view (admin). */
export async function getMessage(req, res) {
  try {
    await ensureSeed();
    const m = await ContactMessageModel.findById(req.params.id).lean();
    if (!m) return res.status(404).json({ error: "Message not found" });
    res.json({
      item: {
        id: String(m._id),
        name: m.name,
        email: m.email,
        subject: m.subject,
        message: m.message,
        read: m.read,
        mailed: m.mailed,
        createdAt: new Date(m.createdAt).toISOString(),
      },
    });
  } catch {
    res.status(404).json({ error: "Message not found" });
  }
}

export async function markMessageRead(req, res) {
  try {
    await ensureSeed();
    await ContactMessageModel.updateOne({ _id: req.params.id }, { $set: { read: !!req.body?.read } });
    res.json({ ok: true });
  } catch {
    res.status(500).json({ error: "Update failed" });
  }
}

export async function deleteMessage(req, res) {
  try {
    await ensureSeed();
    const r = await ContactMessageModel.deleteOne({ _id: req.params.id });
    if (r.deletedCount === 0) {
      return res.status(404).json({ error: "Message not found" });
    }
    res.json({ ok: true });
  } catch {
    res.status(500).json({ error: "Delete failed" });
  }
}
