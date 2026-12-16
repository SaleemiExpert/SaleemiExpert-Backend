import BlogPost from "../models/BlogPost.model.js";

// ── GET /api/blog ─────────────────────────────────────────────
// Public. Returns every stored post including deleted flags so
// the website can merge them over its built-in guide posts.
export const getBlogPosts = async (req, res) => {
  try {
    const posts = await BlogPost.find().sort({ createdAt: -1 });
    res.json({ success: true, data: posts });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── PUT /api/blog/:slug ───────────────────────────────────────
// Admin. Creates or updates one post (upsert by slug). Sending
// deleted:true hides a built-in guide without removing its code.
export const upsertBlogPost = async (req, res) => {
  try {
    const slug = String(req.params.slug || "").trim().toLowerCase();
    if (!slug) {
      return res.status(400).json({ success: false, message: "Slug is required." });
    }
    const { title, description, category, date, content, deleted } = req.body || {};
    const post = await BlogPost.findOneAndUpdate(
      { slug },
      {
        slug,
        title: title ?? "",
        description: description ?? "",
        category: category ?? "Guides",
        date: date ?? "",
        content: content ?? "",
        deleted: Boolean(deleted),
      },
      { new: true, upsert: true, runValidators: true },
    );
    res.json({ success: true, data: post });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── DELETE /api/blog/:slug ────────────────────────────────────
// Admin. Removes the stored row entirely. For a post that only
// exists in the database this deletes it for good; for a built-in
// guide it restores the original built-in version.
export const deleteBlogPost = async (req, res) => {
  try {
    const slug = String(req.params.slug || "").trim().toLowerCase();
    await BlogPost.findOneAndDelete({ slug });
    res.json({ success: true, message: "Blog post deleted." });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
