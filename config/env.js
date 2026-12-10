import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Backend secrets are kept inside the backend folder.
dotenv.config({ path: path.resolve(__dirname, "../.env") });

function str(key, fallback = "") {
  return process.env[key] ?? fallback;
}

const isProduction = str("NODE_ENV", "development") === "production";

export const env = {
  port: Number(str("PORT", "5001")) || 5001,
  mongoUri: str("MONGODB_URI", "mongodb://127.0.0.1:27017/ayesha_portfolio"),
  isProduction,

  sessionSecret: str("SESSION_SECRET", "ayesha-portfolio-fallback-salt"),
  // Separate key for AES-256-GCM encrypted integration credentials.
  // Falls back to SESSION_SECRET only for backwards compatibility in local dev.
  credentialKey: str("CREDENTIAL_ENCRYPTION_KEY", ""),
  // Admin bootstrap values — used only when the admin account does not exist yet.
  adminEmail: str("ADMIN_EMAIL", str("MAIL_FROM_EMAIL", "admin@example.com")),
  adminUsername: str("ADMIN_USERNAME", "ayesha"),
  adminDefaultPassword: str("ADMIN_DEFAULT_PASSWORD", "ayesha2026"),
  adminDefaultToken: str("ADMIN_DEFAULT_TOKEN", ""),
  // Comma-separated list of allowed browser origins for credentialed requests.
  frontendUrl: str("FRONTEND_URL", "http://localhost:3000"),
  backendUrl: str("BACKEND_URL", "http://localhost:5001"),
  corsOrigins: str(
    "CORS_ORIGINS",
    str("APP_ORIGIN", str("FRONTEND_URL", "http://localhost:3000"))
  )
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
  sessionTtlMs: (Number(str("ADMIN_SESSION_HOURS", "10")) || 10) * 60 * 60 * 1000,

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
  cloudinary: {
    cloudName: str("CLOUDINARY_CLOUD_NAME"),
    apiKey: str("CLOUDINARY_API_KEY"),
    apiSecret: str("CLOUDINARY_API_SECRET"),
  },
};
