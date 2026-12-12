import Visitor from "../models/Visitor.model.js";

// ── Source detection ──────────────────────────────────────────
// Turn the referring site (or utm_source) into a friendly name:
// Facebook, LinkedIn, Twitter / X, Instagram, Google, Direct…
const SOURCE_RULES = [
  [/facebook\.|fb\.com|fb\.me/, "Facebook"],
  [/instagram\./, "Instagram"],
  [/linkedin\.|lnkd\.in/, "LinkedIn"],
  [/twitter\.|x\.com|t\.co/, "Twitter / X"],
  [/google\./, "Google"],
  [/youtube\.|youtu\.be/, "YouTube"],
  [/whatsapp/, "WhatsApp"],
  [/bing\./, "Bing"],
  [/duckduckgo/, "DuckDuckGo"],
  [/pinterest\.|pin\.it/, "Pinterest"],
  [/tiktok\./, "TikTok"],
  [/fiverr\./, "Fiverr"],
  [/upwork\./, "Upwork"],
  [/saleemiexpert\.com/, "Internal"],
];

const UTM_SOURCE_NAMES = {
  facebook: "Facebook",
  fb: "Facebook",
  instagram: "Instagram",
  ig: "Instagram",
  linkedin: "LinkedIn",
  twitter: "Twitter / X",
  x: "Twitter / X",
  google: "Google",
  youtube: "YouTube",
  whatsapp: "WhatsApp",
  fiverr: "Fiverr",
  upwork: "Upwork",
};

const detectSource = (referrer, utmSource) => {
  if (utmSource) {
    const key = utmSource.trim().toLowerCase();
    return (
      UTM_SOURCE_NAMES[key] ||
      key.charAt(0).toUpperCase() + key.slice(1)
    );
  }
  if (!referrer) return "Direct";
  let host = "";
  try {
    host = new URL(referrer).hostname.toLowerCase();
  } catch {
    return "Direct";
  }
  for (const [pattern, name] of SOURCE_RULES) {
    if (pattern.test(host)) return name;
  }
  return host.replace(/^www\./, "");
};

// ── User-agent parsing (simple, no dependency) ────────────────
const parseUserAgent = (ua = "") => {
  const device = /iPad|Tablet/i.test(ua)
    ? "Tablet"
    : /Mobi|Android|iPhone/i.test(ua)
      ? "Mobile"
      : "Desktop";

  const browser = /Edg\//.test(ua)
    ? "Edge"
    : /OPR\/|Opera/.test(ua)
      ? "Opera"
      : /SamsungBrowser/.test(ua)
        ? "Samsung Internet"
        : /Firefox\//.test(ua)
          ? "Firefox"
          : /Chrome\//.test(ua)
            ? "Chrome"
            : /Safari\//.test(ua)
              ? "Safari"
              : "Other";

  const os = /Windows/.test(ua)
    ? "Windows"
    : /Android/.test(ua)
      ? "Android"
      : /iPhone|iPad|iOS/.test(ua)
        ? "iOS"
        : /Mac OS/.test(ua)
          ? "macOS"
          : /Linux/.test(ua)
            ? "Linux"
            : "Other";

  return { device, browser, os };
};

const BOT_PATTERN =
  /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|whatsapp|telegrambot|headless|lighthouse|pingdom|uptimerobot/i;

// ── Geo lookup ────────────────────────────────────────────────
// Vercel sends geo headers; if they are missing, fall back to the
// free ip-api.com lookup (cached per IP, short timeout, never fatal).
const geoCache = new Map();

const countryName = (code) => {
  if (!code) return "";
  try {
    return new Intl.DisplayNames(["en"], { type: "region" }).of(code) || code;
  } catch {
    return code;
  }
};

const lookupGeo = async (req, ip) => {
  const h = req.headers;
  if (h["x-vercel-ip-country"]) {
    let city = "";
    try {
      city = decodeURIComponent(h["x-vercel-ip-city"] || "");
    } catch {
      city = h["x-vercel-ip-city"] || "";
    }
    return {
      country: countryName(h["x-vercel-ip-country"]),
      region: h["x-vercel-ip-country-region"] || "",
      city,
    };
  }

  if (!ip || ip.startsWith("127.") || ip.startsWith("::") || ip.startsWith("192.168.") || ip.startsWith("10.")) {
    return { country: "", region: "", city: "" };
  }
  if (geoCache.has(ip)) return geoCache.get(ip);

  try {
    const res = await fetch(
      `http://ip-api.com/json/${encodeURIComponent(ip)}?fields=status,country,regionName,city`,
      { signal: AbortSignal.timeout(2500) },
    );
    const data = await res.json();
    const geo =
      data.status === "success"
        ? { country: data.country || "", region: data.regionName || "", city: data.city || "" }
        : { country: "", region: "", city: "" };
    geoCache.set(ip, geo);
    return geo;
  } catch {
    return { country: "", region: "", city: "" };
  }
};

const clientIp = (req) => {
  const forwarded = req.headers["x-forwarded-for"];
  if (forwarded) return String(forwarded).split(",")[0].trim();
  return req.ip || "";
};

const clean = (v, max = 300) => String(v || "").slice(0, max);

// ── POST /api/visitors/track (public) ─────────────────────────
export const trackVisit = async (req, res) => {
  try {
    const {
      page,
      referrer,
      visitorId,
      sessionId,
      language,
      screen,
      utmSource,
      utmMedium,
      utmCampaign,
    } = req.body || {};

    const userAgent = req.headers["user-agent"] || "";

    // Never record admin pages or bots — stats stay human.
    if (
      !page ||
      String(page).startsWith("/admin") ||
      BOT_PATTERN.test(userAgent)
    ) {
      return res.json({ success: true, recorded: false });
    }

    const ip = clientIp(req);
    const geo = await lookupGeo(req, ip);
    const { device, browser, os } = parseUserAgent(userAgent);

    await Visitor.create({
      page: clean(page, 200),
      referrer: clean(referrer, 500),
      source: detectSource(referrer, utmSource),
      utmSource: clean(utmSource, 100),
      utmMedium: clean(utmMedium, 100),
      utmCampaign: clean(utmCampaign, 100),
      visitorId: clean(visitorId, 64),
      sessionId: clean(sessionId, 64),
      ip: clean(ip, 64),
      country: geo.country,
      region: geo.region,
      city: geo.city,
      device,
      browser,
      os,
      language: clean(language, 20),
      screen: clean(screen, 20),
      userAgent: clean(userAgent, 500),
    });

    return res.json({ success: true, recorded: true });
  } catch (err) {
    // Tracking must never break the visitor's page.
    return res.json({ success: true, recorded: false });
  }
};

// Start of today in Pakistan time (UTC+5), as a UTC Date.
const startOfTodayPKT = () => {
  const now = new Date();
  const pkt = new Date(now.getTime() + 5 * 60 * 60 * 1000);
  pkt.setUTCHours(0, 0, 0, 0);
  return new Date(pkt.getTime() - 5 * 60 * 60 * 1000);
};

const groupCount = (field, limit = 10) => [
  { $match: { [field]: { $nin: ["", null] } } },
  { $group: { _id: `$${field}`, count: { $sum: 1 } } },
  { $sort: { count: -1 } },
  { $limit: limit },
  { $project: { _id: 0, name: "$_id", count: 1 } },
];

// ── GET /api/visitors/stats (admin) ───────────────────────────
export const getVisitorStats = async (req, res) => {
  try {
    const todayStart = startOfTodayPKT();
    const weekStart = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const [
      total,
      today,
      last7Days,
      uniqueVisitors,
      uniqueToday,
      bySource,
      byPage,
      byCountry,
      byDevice,
      recent,
    ] = await Promise.all([
      Visitor.countDocuments(),
      Visitor.countDocuments({ createdAt: { $gte: todayStart } }),
      Visitor.countDocuments({ createdAt: { $gte: weekStart } }),
      Visitor.distinct("visitorId").then(
        (ids) => ids.filter(Boolean).length,
      ),
      Visitor.distinct("visitorId", {
        createdAt: { $gte: todayStart },
      }).then((ids) => ids.filter(Boolean).length),
      Visitor.aggregate(groupCount("source")),
      Visitor.aggregate(groupCount("page")),
      Visitor.aggregate(groupCount("country")),
      Visitor.aggregate(groupCount("device", 5)),
      Visitor.find()
        .sort({ createdAt: -1 })
        .limit(50)
        .select(
          "page source referrer country region city device browser os ip createdAt",
        )
        .lean(),
    ]);

    return res.json({
      success: true,
      data: {
        total,
        today,
        last7Days,
        uniqueVisitors,
        uniqueToday,
        bySource,
        byPage,
        byCountry,
        byDevice,
        recent,
      },
    });
  } catch (err) {
    return res
      .status(500)
      .json({ success: false, message: "Failed to load visitor stats." });
  }
};
