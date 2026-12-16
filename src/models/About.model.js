import mongoose from "mongoose";

const aboutSchema = new mongoose.Schema({
  name:      { type: String, default: "SaleemiExpert" },
  title:     { type: String, default: "Shopify & WooCommerce Specialist" },
  tagline:   { type: String },
  bio:       { type: String },
  bio2:      { type: String },
  email:     { type: String },
  whatsapp:  { type: String },
  location:  { type: String },
  responseTime: { type: String, default: "1 hour" },
  photo:     { type: String },
  cvUrl:     { type: String },
  available: { type: Boolean, default: true },

  // ── Hero Stats ────────────────────────────────────────────
  stats: [{
    value:  { type: Number, default: 0 },
    suffix: { type: String, default: "+" },
    label:  { type: String },
    icon:   { type: String, default: "🚀" },
  }],

  // ── Pricing FAQs ──────────────────────────────────────────
  faqs: [{
    question: { type: String },
    answer:   { type: String },
  }],

  // ── Notification emails ───────────────────────────────────
  notifyEmails: [{
    email: { type: String, required: true, lowercase: true, trim: true },
    label: { type: String, default: "Email" },
  }],

  // ── SMTP config ───────────────────────────────────────────
  smtpConfig: {
    service: { type: String, default: "gmail" },
    host:    { type: String },
    port:    { type: Number },
    secure:  { type: Boolean, default: false },
    user:    { type: String },
  },

  // ── Social links ──────────────────────────────────────────
  socialLinks: [{
    label: { type: String, required: true },
    url:   { type: String, required: true },
    icon:  { type: String, default: "🔗" },
    color: { type: String, default: "#22d3ee" },
  }],

  // ── Skills ────────────────────────────────────────────────
  skills: [{
    category: { type: String },
    items: [{ name: { type: String }, level: { type: Number, min: 0, max: 100 } }],
  }],

  // ── Timeline ──────────────────────────────────────────────
  timeline: [{
    year:    { type: String },
    role:    { type: String },
    company: { type: String },
    desc:    { type: String },
  }],

  // ── Certifications ────────────────────────────────────────
  certifications: [{
    name:   { type: String },
    issuer: { type: String },
    year:   { type: String },
  }],

  // ── Footer Services ───────────────────────────────────────
  footerServices: [{
    label: { type: String },
    url:   { type: String, default: "/services" },
  }],

  // ── Downloads (free software / videos / files) ────────────
  // Shown on the public /downloads page; editable in
  // Admin → About → Downloads.
  downloads: [{
    title:       { type: String, required: true },
    description: { type: String },
    fileUrl:     { type: String, required: true },
    fileType:    { type: String, default: "Other" },
    size:        { type: String },
  }],

  // ── Online Classes packages ───────────────────────────────
  // Daily / Weekly / Monthly packages shown on the public
  // /online-classes page; editable in Admin → About → Online
  // Classes. Price is a string Haroon sets himself (blank =
  // "Ask price on WhatsApp" on the page).
  classPackages: [{
    name:        { type: String, required: true },
    price:       { type: String, default: "" },
    unit:        { type: String },
    description: { type: String },
    features:    { type: String },
    highlighted: { type: Boolean, default: false },
  }],

  // ── Online Classes schedule + join/pay steps ──────────────
  // Shown under the packages on /online-classes; editable in
  // Admin → Online Classes.
  followPrompt: {
    enabled: { type: Boolean, default: true },
    hours: { type: Number, default: 24 },
    pageUrl: { type: String },
  },

  // ── Website chatbot settings ──────────────────────────────
  // Chat widget on public pages; editable in Admin → Chatbot.
  chatbot: {
    enabled: { type: Boolean, default: true },
    botName: { type: String },
    welcome: { type: String },
  },
  classInfo: {
    showPrices: { type: Boolean, default: true },
    bookedSlots: [{ type: String }],
    // Student name per booked slot key, shown publicly.
    slotStudents: { type: Object, default: {} },
    studentsLearned: { type: Number, default: 749 },
    // Auto-increase start date "YYYY-MM-DD" (counter +1/+2 daily);
    // empty string = auto-increase off.
    studentsAutoFrom: { type: String },
    subjects: [{ type: String }],
    slot1Label: { type: String },
    slot2Label: { type: String },
    scheduleTitle: { type: String },
    scheduleText:  { type: String },
    stepsTitle:    { type: String },
    steps: [{
      icon:  { type: String },
      title: { type: String },
      text:  { type: String },
    }],
    paymentNote: { type: String },
  },

}, { timestamps: true });

export default mongoose.model("About", aboutSchema);
