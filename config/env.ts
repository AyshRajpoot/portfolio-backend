// ─── Centralized environment configuration ───

function str(key: string, fallback = ""): string {
  return process.env[key] ?? fallback;
}

export const env = {
  mongoUri: str("MONGODB_URI", "mongodb://127.0.0.1:27017/ayesha_portfolio"),

  sessionSecret: str("SESSION_SECRET", "ayesha-portfolio-fallback-salt"),
  adminUsername: str("ADMIN_USERNAME", "ayesha"),
  adminDefaultPassword: str("ADMIN_DEFAULT_PASSWORD", "ayesha2026"),

  smtp: {
    host: str("SMTP_HOST"),
    port: Number(str("SMTP_PORT", "587")) || 587,
    secure: str("SMTP_SECURE", "false") === "true",
    user: str("SMTP_USER"),
    pass: str("SMTP_PASS"),
  },
  mailFromName: str("MAIL_FROM_NAME", "Ayesha — Portfolio"),
  mailFromEmail: str("MAIL_FROM_EMAIL", "ms.ayshrajpoot@gmail.com"),
  notifyEmail: str("NOTIFY_EMAIL", "ms.ayshrajpoot@gmail.com"),
} as const;
