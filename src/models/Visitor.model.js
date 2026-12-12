import mongoose from "mongoose";

// One record per public page view — who visited, which page, and
// where they came from (Facebook, LinkedIn, Google, Direct…).
// Shown in Admin → Visitors.
const visitorSchema = new mongoose.Schema(
  {
    page: { type: String, required: true }, // e.g. /downloads
    referrer: { type: String, default: "" }, // full referring URL
    source: { type: String, default: "Direct" }, // Facebook / Google / Direct…
    utmSource: { type: String, default: "" },
    utmMedium: { type: String, default: "" },
    utmCampaign: { type: String, default: "" },

    visitorId: { type: String, default: "" }, // persistent per browser
    sessionId: { type: String, default: "" }, // per browser session

    ip: { type: String, default: "" },
    country: { type: String, default: "" },
    region: { type: String, default: "" },
    city: { type: String, default: "" },

    device: { type: String, default: "" }, // Mobile / Tablet / Desktop
    browser: { type: String, default: "" },
    os: { type: String, default: "" },
    language: { type: String, default: "" },
    screen: { type: String, default: "" },
    userAgent: { type: String, default: "" },
  },
  { timestamps: true },
);

visitorSchema.index({ createdAt: -1 });
visitorSchema.index({ source: 1, createdAt: -1 });
visitorSchema.index({ visitorId: 1 });

export default mongoose.model("Visitor", visitorSchema);
