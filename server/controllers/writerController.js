import fs from 'fs';
import imagekit from '../configs/imageKit.js';
import Blog from '../models/Blog.js';
import Comment from '../models/Comment.js';

// ─── Get writer's own blogs ────────────────────────────────────────────────
export const getMyBlogs = async (req, res) => {
  try {
    const blogs = await Blog.find({ author: req.user._id })
      .sort({ createdAt: -1 })
      .select('title subTitle category image status isPublished views likes readTime tags createdAt');
    res.json({ success: true, blogs });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// ─── Writer stats ──────────────────────────────────────────────────────────
export const getWriterStats = async (req, res) => {
  try {
    const blogs = await Blog.find({ author: req.user._id });
    const totalBlogs = blogs.length;
    const published = blogs.filter(b => b.isPublished).length;
    const drafts = blogs.filter(b => b.status === 'draft').length;
    const pending = blogs.filter(b => b.status === 'pending').length;
    const totalViews = blogs.reduce((sum, b) => sum + (b.views || 0), 0);
    const totalLikes = blogs.reduce((sum, b) => sum + (b.likes?.length || 0), 0);

    res.json({ success: true, stats: { totalBlogs, published, drafts, pending, totalViews, totalLikes } });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// ─── Create blog (writer) ──────────────────────────────────────────────────
export const createBlog = async (req, res) => {
  try {
    // Writers can always save drafts regardless of approval status.
    // Approval is only required when submitting for review.
    const { title, subTitle, description, category, tags, readTime } = JSON.parse(req.body.blog);
    const imageFile = req.file;

    if (!title || !description || !category || !imageFile) {
      return res.json({ success: false, message: 'Missing required fields' });
    }

    const fileBuffer = fs.readFileSync(imageFile.path);
    const response = await imagekit.upload({
      file: fileBuffer,
      fileName: imageFile.originalname,
      folder: '/blogs'
    });

    const blog = await Blog.create({
      title,
      subTitle,
      description,
      category,
      image: response.url,
      author: req.user._id,
      tags: tags || [],
      readTime: readTime || 3,
      status: 'draft',
      isPublished: false
    });

    res.json({ success: true, message: 'Blog created as draft', blog });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// ─── Update own blog (writer) ──────────────────────────────────────────────
export const updateBlog = async (req, res) => {
  try {
    const { id } = req.params;
    const blog = await Blog.findOne({ _id: id, author: req.user._id });
    if (!blog) return res.json({ success: false, message: 'Blog not found or not yours' });

    // Can only edit drafts or rejected blogs
    if (blog.status === 'pending') {
      return res.json({ success: false, message: 'Cannot edit a blog that is pending review' });
    }
    if (blog.status === 'approved' && blog.isPublished) {
      return res.json({ success: false, message: 'Cannot edit a published blog. Contact admin.' });
    }

    const updates = JSON.parse(req.body.blog || '{}');

    // If new image uploaded, upload to ImageKit
    if (req.file) {
      const fileBuffer = fs.readFileSync(req.file.path);
      const response = await imagekit.upload({
        file: fileBuffer,
        fileName: req.file.originalname,
        folder: '/blogs'
      });
      updates.image = response.url;
    }

    // Reset status to draft after edit
    updates.status = 'draft';
    updates.isPublished = false;

    const updated = await Blog.findByIdAndUpdate(id, updates, { new: true });
    res.json({ success: true, message: 'Blog updated', blog: updated });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// ─── Submit blog for review ────────────────────────────────────────────────
export const submitForReview = async (req, res) => {
  try {
    const { id } = req.body;
    const blog = await Blog.findOne({ _id: id, author: req.user._id });
    if (!blog) return res.json({ success: false, message: 'Blog not found or not yours' });

    // Only approved writers can submit for admin review
    if (!req.user.isApproved) {
      return res.json({ success: false, message: 'Your writer account is pending admin approval. You cannot submit for review yet.' });
    }

    if (blog.status === 'pending') {
      return res.json({ success: false, message: 'Already submitted for review' });
    }

    blog.status = 'pending';
    await blog.save();
    res.json({ success: true, message: 'Blog submitted for admin review' });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// ─── Delete own blog ───────────────────────────────────────────────────────
export const deleteMyBlog = async (req, res) => {
  try {
    const { id } = req.body;
    const blog = await Blog.findOne({ _id: id, author: req.user._id });
    if (!blog) return res.json({ success: false, message: 'Blog not found or not yours' });

    await Blog.findByIdAndDelete(id);
    await Comment.deleteMany({ blog: id });
    res.json({ success: true, message: 'Blog deleted' });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};
