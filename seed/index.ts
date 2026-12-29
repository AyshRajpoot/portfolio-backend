import { connectDB } from "@backend/config/db";
import { env } from "@backend/config/env";
import { SiteConfigModel } from "@backend/models/site-config.model";
import { ProjectModel } from "@backend/models/project.model";
import { SkillCategoryModel } from "@backend/models/skill.model";
import { AdminUserModel } from "@backend/models/admin-user.model";
import { CVModel } from "@backend/models/cv.model";
import { projectTags, refreshAbout, DEFAULT_SITE, DEFAULT_PROJECTS, DEFAULT_SKILLS, DEFAULT_ADMIN_THEME } from "./defaults";
import { DEFAULT_CV } from "./cv-defaults";
import { hashPassword } from "@backend/services/auth.service";
import type { SiteData, ProjectData, SkillData } from "@/lib/types";

function safeParse<T>(val: unknown, fallback: T): T {
  if (val === undefined || val === null) return fallback;
  return val as T;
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
      password: hashPassword(env.adminDefaultPassword),
    });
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
        pass: env.smtp.pass,
        fromName: env.mailFromName,
        fromEmail: env.mailFromEmail,
        notifyEmail: env.notifyEmail,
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
  await ensureSeed();

  const [cfgRow, projectRows, skillRows] = await Promise.all([
    SiteConfigModel.findById("main").lean(),
    ProjectModel.find().sort({ order: "asc" }).lean(),
    SkillCategoryModel.find().sort({ order: "asc" }).lean(),
  ]);

  const config: SiteData = safeParse<SiteData>(cfgRow?.data, DEFAULT_SITE);
  config.about = refreshAbout(config.about);

  const projects: ProjectData[] = projectRows.map((p) => ({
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
    order: p.order ?? 0,
  }));

  const skills: SkillData[] = skillRows.map((s) => ({
    id: String(s._id),
    icon: s.icon ?? "",
    title: s.title,
    tags: safeParse(s.tags, []),
    order: s.order ?? 0,
  }));

  return {
    config,
    adminTheme: cfgRow?.adminTheme ?? DEFAULT_ADMIN_THEME,
    projects,
    skills,
    updatedAt: cfgRow?.updatedAt ? new Date(cfgRow.updatedAt).toISOString() : new Date(0).toISOString(),
  };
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
    pass: s?.pass || env.smtp.pass,
    fromName: s?.fromName || env.mailFromName,
    fromEmail: s?.fromEmail || env.mailFromEmail,
    notifyEmail: s?.notifyEmail || env.notifyEmail,
  };
}
