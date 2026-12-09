import { NextResponse } from "next/server";
import { ensureSeed } from "@backend/seed";
import { ContactMessageModel } from "@backend/models/contact-message.model";
import { sendMail, contactNotificationHtml, isSmtpConfigured } from "@backend/services/mailer.service";
import { getSmtpConfig } from "@backend/seed";
import type { MessageData } from "@/lib/types";

// ─── Contact controller — form submit (public) + inbox (admin) ───

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Portfolio contact form → DB save + email notification. */
export async function submitMessage(body: Record<string, unknown>) {
  await ensureSeed();

  const name = String(body.name ?? "").trim();
  const email = String(body.email ?? "").trim();
  const subject = String(body.subject ?? "").trim();
  const message = String(body.message ?? "").trim();

  if (!name || !message) {
    return NextResponse.json({ error: "Name aur message zaroori hain" }, { status: 400 });
  }
  if (!EMAIL_RE.test(email)) {
    return NextResponse.json({ error: "Valid email address dalein" }, { status: 400 });
  }
  if (message.length > 5000) {
    return NextResponse.json({ error: "Message bohot lamba hai (max 5000 chars)" }, { status: 400 });
  }

  // 1) DB save — hamesha
  const created = await ContactMessageModel.create({ name, email, subject, message });

  // 2) Email notification (agar SMTP configured ho)
  const smtp = await getSmtpConfig();
  let mailed = false;
  let mailError: string | undefined;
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

  return NextResponse.json({
    ok: true,
    saved: true,
    mailed,
    ...(mailed ? {} : { notice: "Message save ho gaya (email abhi send nahi hua)" }),
    ...(mailError && !mailed ? { mailError } : {}),
  });
}

/** Inbox list (admin). */
export async function listMessages() {
  await ensureSeed();
  const rows = await ContactMessageModel.find().sort({ createdAt: "desc" }).lean();
  const items: MessageData[] = rows.map((m) => ({
    id: String(m._id),
    name: m.name,
    email: m.email,
    subject: m.subject,
    message: m.message,
    read: m.read,
    mailed: m.mailed,
    createdAt: new Date(m.createdAt).toISOString(),
  }));
  return NextResponse.json({ items, unread: items.filter((i) => !i.read).length });
}

export async function markMessageRead(id: string, read: boolean) {
  await ensureSeed();
  await ContactMessageModel.updateOne({ _id: id }, { $set: { read } });
  return NextResponse.json({ ok: true });
}

export async function deleteMessage(id: string) {
  await ensureSeed();
  const res = await ContactMessageModel.deleteOne({ _id: id });
  if (res.deletedCount === 0) {
    return NextResponse.json({ error: "Message not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
