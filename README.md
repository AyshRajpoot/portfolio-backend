# Backend — Node.js + Express + MongoDB (MVC)

## Structure

```
backend/
├── server.js           # Express app entry (port 5001)
├── config/
│   ├── env.js          # .env reader (dotenv)
│   └── db.js           # Mongoose connection
├── models/             # M — Mongoose schemas (7)
│   ├── site-config.model.js
│   ├── project.model.js
│   ├── skill.model.js
│   ├── media.model.js
│   ├── admin-user.model.js
│   ├── contact-message.model.js
│   └── cv.model.js
├── controllers/        # C — business logic (8)
├── routes/             # API endpoints (8 routers, /api pe mount)
├── services/
│   ├── auth.service.js     # scrypt password + revocable token sessions
│   └── mailer.service.js   # nodemailer (SMTP DB se)
├── middleware/
│   └── auth.js         # requireAuth — Bearer token / httpOnly cookie
├── models/             # + admin-session, admin-account, admin-audit-log
└── seed/               # default content, idempotent ensureSeed()
```

## API Endpoints

Public:
- `GET  /api/config` — poora site payload (live polling)
- `GET  /api/cv` — CV data
- `POST /api/contact` — contact form (DB save + email)
- `GET  /api/media/:id` — uploaded media serve

Admin — **sirf valid admin token ke saath** (httpOnly cookie `pf_session` ya
`Authorization: Bearer <token>` / `X-Admin-Token`). Har login pe naya random
256-bit token banta hai; sirf uska SHA-256 hash MongoDB me `AdminSession` me
expiry ke saath save hota hai. Logout aur password change se sessions revoke ho
jate hain. Purane sha256 password hashes pehle login pe scrypt me upgrade ho
jate hain.

- `POST /api/admin/login` → body `{ email, password }` (dono zaroori) →
  `{ ok, token, expiresAt, admin }` + httpOnly cookie
- `POST /api/admin/logout`, `GET /api/admin/session`, `POST /api/admin/password`
- `PUT  /api/admin/config` — section-wise site config
- `POST /api/admin/projects`, `PUT|DELETE /api/admin/projects/:id`
- `POST /api/admin/skills`, `PUT|DELETE /api/admin/skills/:id`
- `POST /api/admin/reorder` — {type: projects|skills, ids}
- `GET|POST /api/admin/media`, `DELETE /api/admin/media/:id` (multer upload)
- `GET  /api/admin/messages`, `PUT|DELETE /api/admin/messages/:id`
- `GET|PUT /api/admin/cv`, `GET|PUT /api/admin/settings`
- `POST /api/admin/settings/test-email`

Server `.env` options: `ADMIN_EMAIL` (admin login email — default `MAIL_FROM_EMAIL`),
`ADMIN_SESSION_HOURS` (default 10), `ADMIN_DEFAULT_TOKEN` (optional static automation token —
empty by default), `APP_ORIGIN` (comma-separated allowed origins),
`ADMIN_DEFAULT_PASSWORD` (sirf pehli admin user banane ke liye).

Production me `/admin/*` server-side gate hai: bina token ke sirf standalone
login page milta hai, admin SPA aur uska JS bundle nahi. `/`, `/cv`, `/api/config`,
`/api/cv`, `/api/contact` public rehte hain. Admin responses me
`Cache-Control: no-store` aur `X-Robots-Tag: noindex` headers hain.

## Run

```bash
node server.js     # ya: bun server.js
```

MongoDB local (`MONGODB_URI`) pehle se chal raha ho — root se `bash scripts/ensure-mongo.sh`.
