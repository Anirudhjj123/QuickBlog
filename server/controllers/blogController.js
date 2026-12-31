import fs from 'fs'
import imagekit from '../configs/imageKit.js';
import Blog from '../models/Blog.js';
import Comment from '../models/Comment.js'
import Newsletter from '../models/Newsletter.js';

// ─── Add blog (Admin only) ────────────────────────────────────────────────
export const addBlog = async (req, res) => {
  try {
    const { title, subTitle, description, category, isPublished, tags, readTime } = JSON.parse(req.body.blog);
    const imageFile = req.file;

    if (!title || !description || !category || !imageFile) {
      return res.json({ success: false, message: "Missing required fields" });
    }

    const fileBuffer = fs.readFileSync(imageFile.path);
    const response = await imagekit.upload({
      file: fileBuffer,
      fileName: imageFile.originalname,
      folder: "/blogs"
    });

    const image = response.url;

    await Blog.create({
      title, subTitle, description, category, image,
      isPublished,
      author: req.user?._id || null,
      tags: tags || [],
      readTime: readTime || 3,
      status: isPublished ? 'approved' : 'draft'
    });

    res.json({ success: true, message: "Blog added successfully", imageUrl: response.url });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// ─── AI Blog Description Generator ────────────────────────────────────────
export const generateBlogDescription = async (req, res) => {
  try {
    const { title, subTitle } = req.body;
    if (!title || !subTitle) {
      return res.status(400).json({ success: false, message: 'Title and subtitle are required' });
    }

    const groqKey = process.env.GROQ_API_KEY?.trim();
    if (!groqKey) {
      return res.status(500).json({ success: false, message: 'GROQ_API_KEY is not configured' });
    }

    const prompt = `Write a medium-length blog description for a blog post with this title and subtitle. The description should be relevant, engaging, and useful for a blog post introduction. Use markdown headings and paragraphs only. Do not add code blocks or extra metadata.`;

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${groqKey}`,
      },
      body: JSON.stringify({
        model: 'llama-3.1-8b-instant',
        messages: [
          { role: 'system', content: 'You are a helpful assistant that writes blog content.' },
          { role: 'user', content: `${prompt}\n\nTitle: ${title}\nSubtitle: ${subTitle}` },
        ],
        max_tokens: 400,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`AI request failed: ${errorText}`);
    }

    const aiData = await response.json();
    const content = aiData?.choices?.[0]?.message?.content;
    if (!content) throw new Error('AI returned no content');

    res.json({ success: true, content });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// ─── Get all published blogs (public) with search + filter + pagination ────
export const getAllBlogs = async (req, res) => {
  try {
    const { search, category, tag, page = 1, limit = 10, sort = 'newest' } = req.query;

    const filter = { isPublished: true };

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { subTitle: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }
    if (category && category !== 'All') filter.category = category;
    if (tag) filter.tags = { $in: [tag] };

    const sortOptions = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      popular: { views: -1 },
      liked: { 'likes': -1 }
    };

    const skip = (page - 1) * limit;
    const blogs = await Blog.find(filter)
      .populate('author', 'name avatar bio')
      .sort(sortOptions[sort] || { createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    const total = await Blog.countDocuments(filter);

    res.json({
      success: true, blogs, total,
      page: Number(page),
      pages: Math.ceil(total / limit)
    });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// ─── Get blog by ID (public) — also increments view count ─────────────────
export const getBlogById = async (req, res) => {
  try {
    const { blogId } = req.params;
    const blog = await Blog.findById(blogId).populate('author', 'name avatar bio');
    if (!blog) return res.json({ success: false, message: "Blog not found" });

    // Increment views
    blog.views = (blog.views || 0) + 1;
    await blog.save();

    // Get related blogs (same category, exclude this blog)
    const related = await Blog.find({
      category: blog.category,
      _id: { $ne: blogId },
      isPublished: true
    })
      .limit(3)
      .select('title subTitle image category createdAt readTime')
      .populate('author', 'name avatar');

    res.json({ success: true, blog, related });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// ─── Delete blog (Admin) ──────────────────────────────────────────────────
export const deleteBlogById = async (req, res) => {
  try {
    const { id } = req.body;
    await Blog.findByIdAndDelete(id);
    await Comment.deleteMany({ blog: id });
    res.json({ success: true, message: 'Blog deleted successfully' });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// ─── Toggle publish (Admin) ────────────────────────────────────────────────
export const togglePublish = async (req, res) => {
  try {
    const { id } = req.body;
    const blog = await Blog.findById(id);
    blog.isPublished = !blog.isPublished;
    blog.status = blog.isPublished ? 'approved' : 'draft';
    await blog.save();
    res.json({ success: true, message: 'Blog status updated' });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// ─── Approve pending blog (Admin) ─────────────────────────────────────────
export const approveBlog = async (req, res) => {
  try {
    const { id } = req.body;
    const blog = await Blog.findByIdAndUpdate(
      id,
      { status: 'approved', isPublished: true, rejectionReason: '' },
      { new: true }
    );
    if (!blog) return res.json({ success: false, message: 'Blog not found' });
    res.json({ success: true, message: 'Blog approved and published', blog });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// ─── Reject pending blog (Admin) ──────────────────────────────────────────
export const rejectBlog = async (req, res) => {
  try {
    const { id, reason } = req.body;
    const blog = await Blog.findByIdAndUpdate(
      id,
      { status: 'rejected', isPublished: false, rejectionReason: reason || 'Does not meet guidelines' },
      { new: true }
    );
    if (!blog) return res.json({ success: false, message: 'Blog not found' });
    res.json({ success: true, message: 'Blog rejected', blog });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// ─── Get pending blogs (Admin) ─────────────────────────────────────────────
export const getPendingBlogs = async (req, res) => {
  try {
    const blogs = await Blog.find({ status: 'pending' })
      .populate('author', 'name email avatar')
      .sort({ createdAt: -1 });
    res.json({ success: true, blogs });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// ─── Like / Unlike a blog (logged-in users) ───────────────────────────────
export const toggleLike = async (req, res) => {
  try {
    const { blogId } = req.body;
    const userId = req.user._id;

    const blog = await Blog.findById(blogId);
    if (!blog) return res.json({ success: false, message: 'Blog not found' });

    const idx = blog.likes.indexOf(userId);
    let liked;
    if (idx === -1) {
      blog.likes.push(userId);
      liked = true;
    } else {
      blog.likes.splice(idx, 1);
      liked = false;
    }
    await blog.save();
    res.json({ success: true, liked, likesCount: blog.likes.length });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// ─── Add comment ──────────────────────────────────────────────────────────
export const addComment = async (req, res) => {
  try {
    const { blog, name, content } = req.body;
    const userId = req.user?._id || null;
    const commentName = userId ? req.user.name : name;
    await Comment.create({ blog, name: commentName, content, user: userId });
    res.json({ success: true, message: 'Comment added for review' });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// ─── Get approved comments for a blog ────────────────────────────────────
export const getBlogComments = async (req, res) => {
  try {
    const { blogId } = req.body;
    const comments = await Comment.find({ blog: blogId, isApproved: true })
      .sort({ createdAt: -1 })
      .populate('user', 'name avatar');
    res.json({ success: true, comments });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// ─── Newsletter subscribe ─────────────────────────────────────────────────
export const subscribeNewsletter = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.json({ success: false, message: 'Email is required' });

    const existing = await Newsletter.findOne({ email });
    if (existing) {
      if (existing.isSubscribed) return res.json({ success: false, message: 'Already subscribed!' });
      existing.isSubscribed = true;
      await existing.save();
      return res.json({ success: true, message: 'Welcome back! Re-subscribed.' });
    }

    await Newsletter.create({ email });
    res.json({ success: true, message: 'Subscribed successfully! 🎉' });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};
