import Blog from '../models/Blog.js';
import Comment from '../models/Comment.js';
import User from '../models/User.js';
import Newsletter from '../models/Newsletter.js';

// Legacy admin login kept for backward compatibility (now handled by /api/auth/login)
export const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (email !== process.env.ADMIN_EMAIL || password !== process.env.ADMIN_PASSWORD) {
      return res.json({ success: false, message: "Invalid Credentials" });
    }
    // Redirect caller to use new auth endpoint
    res.json({ success: false, message: "Please use /api/auth/login for authentication" });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

export const getAllBlogsAdmin = async (req, res) => {
  try {
    const blogs = await Blog.find({})
      .populate('author', 'name email')
      .sort({ createdAt: -1 });
    res.json({ success: true, blogs });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

export const getAllComments = async (req, res) => {
  try {
    const comments = await Comment.find({})
      .populate('blog')
      .populate('user', 'name')
      .sort({ createdAt: -1 });
    res.json({ success: true, comments });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

export const getDashboard = async (req, res) => {
  try {
    const recentBlogs = await Blog.find({})
      .populate('author', 'name')
      .sort({ createdAt: -1 })
      .limit(5);

    const [blogs, comments, drafts, pending, totalUsers, subscribers] = await Promise.all([
      Blog.countDocuments(),
      Comment.countDocuments(),
      Blog.countDocuments({ status: 'draft' }),
      Blog.countDocuments({ status: 'pending' }),
      User.countDocuments(),
      Newsletter.countDocuments({ isSubscribed: true })
    ]);

    const dashboardData = { blogs, comments, drafts, pending, totalUsers, subscribers, recentBlogs };
    res.json({ success: true, dashboardData });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

export const deleteCommentById = async (req, res) => {
  try {
    const { id } = req.body;
    await Comment.findByIdAndDelete(id);
    res.json({ success: true, message: "Comment deleted successfully" });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

export const approveCommentById = async (req, res) => {
  try {
    const { id } = req.body;
    await Comment.findByIdAndUpdate(id, { isApproved: true });
    res.json({ success: true, message: "Comment approved successfully" });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};