import { connectDB } from "../config/db.js";
import { env } from "../config/env.js";
import { SiteConfigModel } from "../models/site-config.model.js";
import { ProjectModel } from "../models/project.model.js";
import { SkillCategoryModel } from "../models/skill.model.js";
import { AdminUserModel } from "../models/admin-user.model.js";
import { CVModel } from "../models/cv.model.js";
import { projectTags, refreshAbout, DEFAULT_SITE, DEFAULT_PROJECTS, DEFAULT_SKILLS, DEFAULT_ADMIN_THEME } from "./defaults.js";
import { DEFAULT_CV } from "./cv-defaults.js";
import { hashPassword } from "../services/auth.service.js";
import { decryptSecret, encryptSecret } from "../services/secret.service.js";

let publicPayloadCache = null;
let publicPayloadCacheAt = 0;
const PUBLIC_CACHE_MS = 5000;

function safeParse(val, fallback) {
  if (val === undefined || val === null) return fallback;
  return val;
}

/** Deep merge — stored config ke missing keys defaults se fill hote hain.
 *  Arrays override-wise: stored array ho to wohi, warna default. */
function deepMergeDefaults(base, override) {
  if (override === undefined || override === null) return base;
  if (Array.isArray(base) || Array.isArray(override)) return override;
  if (typeof base === "object" && typeof override === "object") {
    const out = { ...base };
    for (const [k, v] of Object.entries(override)) {
      out[k] = deepMergeDefaults(base?.[k], v);
    }
    return out;
  }
  return override;
}

/** Idempotent seed — pehli run pe hi default content bana deta hai. */
export async function ensureSeed() {
  await connectDB();

  // admin user
  const admin = await AdminUserModel.findById("main");
  if (!admin) {
    await AdminUserModel.create({
      _id: "main",
      username: env.adminUsername,
      email: env.adminEmail,
      password: hashPassword(env.adminDefaultPassword),
    });
  } else if (!admin.email) {
    // Existing installs: backfill the admin email so email+password login works.
    admin.email = env.adminEmail;
    await admin.save();
  }

  // site config (+ smtp env defaults merge on first run)
  let cfg = await SiteConfigModel.findById("main");
  if (!cfg) {
    cfg = await SiteConfigModel.create({
      _id: "main",
      data: DEFAULT_SITE,
      adminTheme: DEFAULT_ADMIN_THEME,
      smtp: {
        host: env.smtp.host,
        port: env.smtp.port,
        secure: env.smtp.secure,
        user: env.smtp.user,
        pass: encryptSecret(env.smtp.pass),
        fromName: env.mailFromName,
        fromEmail: env.mailFromEmail,
        notifyEmail: env.notifyEmail,
      },
      cloudinary: {
        cloudName: env.cloudinary.cloudName,
        apiKey: env.cloudinary.apiKey,
        apiSecret: encryptSecret(env.cloudinary.apiSecret),
      },
    });
  }

  // projects
  const projectCount = await ProjectModel.countDocuments();
  if (projectCount === 0) {
    await ProjectModel.insertMany(
      DEFAULT_PROJECTS.map((p, i) => ({
        divider: p.divider,
        badge: p.badge,
        badgeIcon: p.badgeIcon,
        icon: p.icon,
        title: p.title,
        subtitle: p.subtitle,
        description: p.description,
        links: p.links,
        tags: p.tags,
        images: p.images,
        order: i,
      }))
    );
  }

  // Fill SEO metadata from the current portfolio once, while preserving any
  // custom SEO values the admin has already entered.
  const seo = cfg.data?.seo ?? {};
  const hero = cfg.data?.hero ?? {};
  const roles = Array.isArray(hero.roles) ? hero.roles.filter(Boolean) : [];
  const currentTitle = String(seo.title || "");
  const currentDescription = String(seo.description || "");
  const generatedCanonical = /^https?:\/\//i.test(env.frontendUrl) && !/localhost|127\.0\.0\.1/i.test(env.frontendUrl)
    ? env.frontendUrl.replace(/\/+$/, "") : "";
  const shouldGenerateDefault = currentTitle === DEFAULT_SITE.seo.title
    || currentDescription === DEFAULT_SITE.seo.description
    || !currentTitle || !currentDescription;
  const generatedTitle = `${String(hero.name || "Ayesha").trim()} — ${String(roles[0] || "MERN Stack Developer").trim()}`.slice(0, 70);
  const projectsTotal = shouldGenerateDefault ? await ProjectModel.countDocuments() : 0;
  const generatedDescription = `${String(hero.description || `${String(hero.name || "Ayesha").trim()} — ${String(roles[0] || "MERN Stack Developer").trim()} portfolio.`).trim()}${projectsTotal ? ` Explore ${projectsTotal} featured projects.` : ""}`.slice(0, 160);
  const desiredSeo = {
    ...seo,
    ...(shouldGenerateDefault ? { title: generatedTitle, description: generatedDescription } : {}),
    ogImage: seo.ogImage || String(hero.photoUrl || ""),
    canonicalUrl: seo.canonicalUrl || generatedCanonical,
    robots: seo.robots || "index,follow",
  };
  const needsSeoUpdate = ["title", "description", "ogImage", "canonicalUrl", "robots"]
    .some((key) => String(seo[key] || "") !== String(desiredSeo[key] || ""));
  if (needsSeoUpdate) {
    cfg.data = {
      ...cfg.data,
      seo: desiredSeo,
    };
    cfg.markModified("data");
    await cfg.save();
  }

  // skills
  const skillCount = await SkillCategoryModel.countDocuments();
  if (skillCount === 0) {
    await SkillCategoryModel.insertMany(
      DEFAULT_SKILLS.map((s, i) => ({
        icon: s.icon,
        title: s.title,
        tags: s.tags,
        order: i,
      }))
    );
  }

  // CV
  const cv = await CVModel.findById("main");
  if (!cv) {
    await CVModel.create({ _id: "main", ...DEFAULT_CV });
  }

  return cfg;
}

/** Full public site payload — portfolio + admin dono use karte hain. */
export async function getSitePayload() {
  if (publicPayloadCache && Date.now() - publicPayloadCacheAt < PUBLIC_CACHE_MS) {
    return publicPayloadCache;
  }
  await ensureSeed();

  const [cfgRow, projectRows, skillRows] = await Promise.all([
    SiteConfigModel.findById("main").lean(),
    ProjectModel.find().sort({ order: "asc" }).lean(),
    SkillCategoryModel.find().sort({ order: "asc" }).lean(),
  ]);

  // stored config me se jo keys missing hon (e.g. purana partial theme save)
  // unhe DEFAULT_SITE se fill karo — isse navbar bg waghera kabhi undefined nahi hoga
  const config = deepMergeDefaults(DEFAULT_SITE, safeParse(cfgRow?.data, {}));
  config.about = refreshAbout(config.about);

  const projects = projectRows.map((p) => ({
    id: String(p._id),
    divider: p.divider ?? "",
    badge: p.badge ?? "",
    badgeIcon: p.badgeIcon ?? "",
    icon: p.icon ?? "",
    title: p.title,
    subtitle: p.subtitle ?? "",
    description: p.description ?? "",
    links: safeParse(p.links, []),
    tags: projectTags(p.title ?? "", safeParse(p.tags, [])),
    images: safeParse(p.images, []),
    visible: p.visible !== false,
    order: p.order ?? 0,
  }));

  const skills = skillRows.map((s) => ({
    id: String(s._id),
    icon: s.icon ?? "",
    title: s.title,
    tags: safeParse(s.tags, []),
    order: s.order ?? 0,
  }));

  publicPayloadCache = {
    config,
    adminTheme: cfgRow?.adminTheme ?? DEFAULT_ADMIN_THEME,
    projects,
    skills,
    updatedAt: cfgRow?.updatedAt ? new Date(cfgRow.updatedAt).toISOString() : new Date(0).toISOString(),
  };
  publicPayloadCacheAt = Date.now();
  return publicPayloadCache;
}

export function clearSitePayloadCache() {
  publicPayloadCache = null;
  publicPayloadCacheAt = 0;
}

/** SMTP config — DB se, env fallback ke saath. */
export async function getSmtpConfig() {
  await ensureSeed();
  const cfg = await SiteConfigModel.findById("main").lean();
  const s = cfg?.smtp;
  return {
    host: s?.host || env.smtp.host,
    port: s?.port || env.smtp.port,
    secure: s?.secure ?? env.smtp.secure,
    user: s?.user || env.smtp.user,
    pass: decryptSecret(s?.pass) || env.smtp.pass,
    fromName: s?.fromName || env.mailFromName,
    fromEmail: s?.fromEmail || env.mailFromEmail,
    notifyEmail: s?.notifyEmail || env.notifyEmail,
  };
}
