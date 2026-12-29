import { isIP } from "node:net";
import crypto from "node:crypto";
import { connectDB } from "../config/db.js";
import { AnalyticsVisitModel } from "../models/analytics-visit.model.js";

const clean = (value, max) => String(value || "").trim().slice(0, max);
const hashIp = (ip) => crypto.createHash("sha256").update(ip || "unknown").digest("hex");
const geoCache = new Map();

function normalizeIp(value) {
  const ip = clean(value, 100);
  return ip.startsWith("::ffff:") ? ip.slice(7) : ip;
}

function requestIp(req) {
  const forwarded = String(
    req.headers["cf-connecting-ip"]
    || req.headers["true-client-ip"]
    || req.headers["x-real-ip"]
    || req.headers["x-forwarded-for"]
    || ""
  ).split(",")[0].trim();
  return normalizeIp(forwarded || req.ip || req.socket?.remoteAddress || "");
}

function userAgentInfo(ua) {
  const value = String(ua || "");
  const device = /iPad|Tablet/i.test(value) ? "Tablet"
    : /Mobile|Android|iPhone|iPod/i.test(value) ? "Mobile" : "Desktop";
  const browser = /Edg\//i.test(value) ? "Edge"
    : /OPR\//i.test(value) ? "Opera"
      : /Chrome\//i.test(value) ? "Chrome"
        : /Firefox\//i.test(value) ? "Firefox"
          : /Safari\//i.test(value) && !/Chrome\//i.test(value) ? "Safari"
            : /MSIE|Trident/i.test(value) ? "Internet Explorer" : "Other";
  const os = /Windows/i.test(value) ? "Windows"
    : /Mac OS X/i.test(value) ? "macOS"
      : /Android/i.test(value) ? "Android"
        : /iPhone|iPad|iPod/i.test(value) ? "iOS"
          : /Linux/i.test(value) ? "Linux" : "Other";
  return { device, browser, os };
}

function headerGeo(req) {
  const header = (names) => names.map((name) => req.headers[name]).find(Boolean);
  return {
    country: clean(header(["cf-ipcountry", "x-vercel-ip-country", "x-country"]) || "", 100),
    city: clean(header(["x-vercel-ip-city", "x-city"]) || "", 100),
  };
}

function isLocalOrPrivate(ip) {
  return !ip || ip === "::1" || ip === "127.0.0.1" || ip === "0.0.0.0"
    || /^10\./.test(ip) || /^192\.168\./.test(ip) || /^172\.(1[6-9]|2\d|3[01])\./.test(ip)
    || ip.startsWith("fc") || ip.startsWith("fd") || ip.startsWith("fe80:");
}

async function resolveGeo(req, ip) {
  const fromHeaders = headerGeo(req);
  const fallback = { country: fromHeaders.country || "Unknown", city: fromHeaders.city || "Unknown" };
  if (!isIP(ip) || isLocalOrPrivate(ip) || ip.startsWith("127.")) {
    return fromHeaders.country || fromHeaders.city ? fallback : { country: "Local network", city: "Localhost" };
  }
  const cached = geoCache.get(ip);
  let value = cached?.value;
  if (!cached || cached.expires <= Date.now()) {
    try {
      const response = await fetch("https://ipwho.is/" + encodeURIComponent(ip), {
        signal: AbortSignal.timeout(2500),
      });
      if (!response.ok) return fallback;
      const result = await response.json();
      if (!result.success) return fallback;
      value = {
        country: clean(result.country, 100), city: clean(result.city, 100),
        organization: clean(result.connection?.org, 160), isp: clean(result.connection?.isp, 160),
      };
      if (geoCache.size >= 2000) geoCache.delete(geoCache.keys().next().value);
      geoCache.set(ip, { value, expires: Date.now() + 3600000 });
    } catch {
      return fallback;
    }
  }
  return { ...value, country: fromHeaders.country || value.country || "Unknown",
    city: fromHeaders.city || value.city || "Unknown" };
}

function pageData(body) {
  return {
    path: clean(body.path || "/", 300) || "/",
    title: clean(body.title, 200),
  };
}

function sectionList(body) {
  if (!Array.isArray(body?.sections)) return [];
  return [...new Set(body.sections.map((value) => clean(value, 40)).filter(Boolean))].slice(0, 20);
}

const loopback = ["127.0.0.1", "::1", "::ffff:127.0.0.1"];
function localVisit(req, ip) {
  const url = req.headers.origin || req.headers.referer;
  if (!url) return loopback.includes(ip);
  try {
    return ["localhost", "127.0.0.1", "[::1]"].includes(new URL(url).hostname);
  } catch { return false; }
}

export async function track(req, res) {
  try {
    await connectDB();
    const sessionId = clean(req.body?.sessionId, 100);
    if (!sessionId) return res.status(400).json({ error: "sessionId is required" });
    const now = new Date();
    const page = pageData(req.body || {});
    const ua = clean(req.headers["user-agent"], 1000);
    const info = userAgentInfo(ua);
    const ip = requestIp(req);
    const duration = Math.min(86400, Math.max(0, Number(req.body?.durationSeconds) || 0));
    const sections = sectionList(req.body);
    const visitorId = clean(req.body?.visitorId, 100);
    if (!await AnalyticsVisitModel.exists({ sessionId })) {
      const returning = visitorId ? Boolean(await AnalyticsVisitModel.exists({ visitorId, sessionId: { $ne: sessionId } })) : false;
      try {
        await AnalyticsVisitModel.create({
          sessionId, visitorId, returning, ip, isLocalhost: localVisit(req, ip), ipHash: hashIp(ip), userAgent: ua, ...info,
          referrer: clean(req.body?.referrer, 500), firstSeenAt: now, lastSeenAt: now,
          sections, pageViews: [{ ...page, startedAt: now, lastSeenAt: now, durationSeconds: duration }],
        });
        const location = await resolveGeo(req, ip);
        await AnalyticsVisitModel.updateOne({ sessionId }, { $set: location });
        return res.status(204).end();
      } catch (error) {
        if (error.code !== 11000) throw error;
      }
    }
    // Concurrent beacons can arrive out of order. Only advance this visit's clocks.
    const added = await AnalyticsVisitModel.updateOne(
      { sessionId, "pageViews.path": { $ne: page.path } },
      { $push: { pageViews: { ...page, startedAt: now, lastSeenAt: now, durationSeconds: duration } },
        $max: { lastSeenAt: now }, $addToSet: { sections: { $each: sections } } }
    );
    if (!added.matchedCount) {
      await AnalyticsVisitModel.updateOne({ sessionId, "pageViews.path": page.path }, {
        $max: { lastSeenAt: now, "pageViews.$.lastSeenAt": now, "pageViews.$.durationSeconds": duration },
        $addToSet: { sections: { $each: sections } },
      });
    }
    return res.status(204).end();
  } catch (error) {
    console.error("[analytics] track failed:", error.message);
    return res.status(204).end();
  }
}

function serialize(visit) {
  const data = visit.toObject();
  data.id = String(data._id);
  delete data._id;
  delete data.__v;
  delete data.ipHash;
  return data;
}

export async function listVisits(req, res) {
  await connectDB();
  const pageSize = Math.min(50, Math.max(1, Number(req.query.pageSize) || 10));
  const page = Math.max(1, Number(req.query.page) || 1);
  const filter = {};
  if (req.query.ip) filter.ip = clean(req.query.ip, 100);
  if (req.query.source === "localhost") {
    filter.$or = [{ isLocalhost: true }, { isLocalhost: { $exists: false }, ip: { $in: loopback } }];
  }
  if (req.query.country) {
    const country = clean(req.query.country, 100);
    filter.country = /^(pk|pakistan)$/i.test(country) ? /^(pk|pakistan)$/i : country;
  }
  if (req.query.device) filter.device = clean(req.query.device, 80);
  if (req.query.from || req.query.to) {
    filter.firstSeenAt = {};
    if (req.query.from) filter.firstSeenAt.$gte = new Date(`${clean(req.query.from, 20)}T00:00:00.000Z`);
    if (req.query.to) filter.firstSeenAt.$lte = new Date(`${clean(req.query.to, 20)}T23:59:59.999Z`);
  }
  const [total, visits, summaryRows, countryList] = await Promise.all([
    AnalyticsVisitModel.countDocuments(filter),
    AnalyticsVisitModel.find(filter)
      .sort({ firstSeenAt: -1, _id: -1 })
      .skip((page - 1) * pageSize)
      .limit(pageSize)
      .lean(),
    AnalyticsVisitModel.aggregate([
      { $match: filter },
      {
        $group: {
          _id: null,
          countries: { $addToSet: "$country" },
          pages: { $sum: { $size: { $ifNull: ["$pageViews", []] } } },
          time: { $sum: { $sum: { $ifNull: ["$pageViews.durationSeconds", []] } } },
        },
      },
    ]),
    AnalyticsVisitModel.distinct("country"),
  ]);
  const summary = summaryRows[0] || { countries: [], pages: 0, time: 0 };
  res.json({
    items: visits.map((visit) => {
      const pages = visit.pageViews || [];
      return {
        id: String(visit._id), sessionId: visit.sessionId, ip: visit.ip, isLocalhost: visit.isLocalhost ?? loopback.includes(visit.ip),
        returning: visit.returning, organization: visit.organization, isp: visit.isp,
        country: visit.country, city: visit.city, device: visit.device,
        browser: visit.browser, os: visit.os, referrer: visit.referrer,
        firstSeenAt: visit.firstSeenAt, lastSeenAt: visit.lastSeenAt,
        pages: pages.length,
        paths: pages.map((page) => page.path),
        lastActivePage: pages.reduce((latest, page) =>
          !latest || page.lastSeenAt >= latest.lastSeenAt ? page : latest, null
        )?.path || "",
        sections: visit.sections || [],
        durationSeconds: pages.reduce((sum, page) => sum + (page.durationSeconds || 0), 0),
      };
    }),
    total,
    page,
    pageSize,
    countries: countryList.filter((value) => value && value !== "Unknown").sort(),
    summary: {
      countries: (summary.countries || []).filter((value) => value && value !== "Unknown").length,
      pages: summary.pages || 0,
      time: Math.round(summary.time || 0),
    },
  });
}

export async function deleteVisit(req, res) {
  await connectDB();
  const result = await AnalyticsVisitModel.deleteOne({ _id: req.params.id });
  if (!result.deletedCount) return res.status(404).json({ error: "Visit not found" });
  return res.json({ ok: true });
}

export async function deleteAllVisits(_req, res) {
  await connectDB();
  const result = await AnalyticsVisitModel.deleteMany({});
  return res.json({ ok: true, deleted: result.deletedCount || 0 });
}

export async function visitDetail(req, res) {
  await connectDB();
  const visit = await AnalyticsVisitModel.findById(req.params.id);
  if (!visit) return res.status(404).json({ error: "Visit not found" });
  return res.json(serialize(visit));
}
