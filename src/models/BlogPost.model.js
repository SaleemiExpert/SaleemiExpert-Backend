import mongoose from "mongoose";

// Blog posts managed from Admin → Blog. The website also ships
// built-in guide posts in code; a row here with the same slug
// overrides the built-in one, and deleted:true hides it.
const blogPostSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    title: { type: String, trim: true, default: "" },
    description: { type: String, trim: true, default: "" },
    category: { type: String, trim: true, default: "Guides" },
    date: { type: String, trim: true, default: "" },
    // Plain-text guide format: heading line + "====" underline,
    // "- " bullet lines, blank line between paragraphs.
    content: { type: String, default: "" },
    deleted: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export default mongoose.model("BlogPost", blogPostSchema);
