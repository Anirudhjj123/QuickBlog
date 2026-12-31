import User from '../models/User.js';
import Blog from '../models/Blog.js';

// ─── Get all users (Admin only) ────────────────────────────────────────────
export const getAllUsers = async (req, res) => {
  try {
    const { role, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (role) filter.role = role;

    const skip = (page - 1) * limit;
    const users = await User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    const total = await User.countDocuments(filter);
    res.json({ success: true, users, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// ─── Approve writer (Admin only) ───────────────────────────────────────────
export const approveWriter = async (req, res) => {
  try {
    const { userId } = req.body;
    const user = await User.findByIdAndUpdate(
      userId,
      { isApproved: true },
      { new: true, select: '-password' }
    );
    if (!user) return res.json({ success: false, message: 'User not found' });
    res.json({ success: true, message: `${user.name} approved as writer`, user });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// ─── Reject writer / change role back to reader ────────────────────────────
export const rejectWriter = async (req, res) => {
  try {
    const { userId } = req.body;
    const user = await User.findByIdAndUpdate(
      userId,
      { isApproved: false, role: 'reader' },
      { new: true, select: '-password' }
    );
    if (!user) return res.json({ success: false, message: 'User not found' });
    res.json({ success: true, message: `${user.name} rejected`, user });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// ─── Toggle user active status (Admin only) ────────────────────────────────
export const toggleUserStatus = async (req, res) => {
  try {
    const { userId } = req.body;
    const user = await User.findById(userId);
    if (!user) return res.json({ success: false, message: 'User not found' });

    user.isActive = !user.isActive;
    await user.save();
    res.json({ success: true, message: `User ${user.isActive ? 'activated' : 'deactivated'}`, user: { id: user._id, isActive: user.isActive } });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// ─── Delete user (Admin only) ──────────────────────────────────────────────
export const deleteUser = async (req, res) => {
  try {
    const { userId } = req.body;
    const user = await User.findByIdAndDelete(userId);
    if (!user) return res.json({ success: false, message: 'User not found' });
    res.json({ success: true, message: 'User deleted' });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// ─── Get pending writers (not yet approved) ────────────────────────────────
export const getPendingWriters = async (req, res) => {
  try {
    const writers = await User.find({ role: 'writer', isApproved: false })
      .select('-password')
      .sort({ createdAt: -1 });
    res.json({ success: true, writers });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// ─── Bookmark a blog (Reader/Writer) ───────────────────────────────────────
export const toggleBookmark = async (req, res) => {
  try {
    const { blogId } = req.body;
    const user = await User.findById(req.user._id);
    if (!user) return res.json({ success: false, message: 'User not found' });

    const idx = user.bookmarks.indexOf(blogId);
    let bookmarked;
    if (idx === -1) {
      user.bookmarks.push(blogId);
      bookmarked = true;
    } else {
      user.bookmarks.splice(idx, 1);
      bookmarked = false;
    }
    await user.save();
    res.json({ success: true, bookmarked, message: bookmarked ? 'Bookmarked!' : 'Bookmark removed' });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// ─── Get analytics summary (Admin) ─────────────────────────────────────────
export const getAnalytics = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalReaders = await User.countDocuments({ role: 'reader' });
    const totalWriters = await User.countDocuments({ role: 'writer' });
    const pendingWriters = await User.countDocuments({ role: 'writer', isApproved: false });
    const totalBlogs = await Blog.countDocuments();
    const totalViews = await Blog.aggregate([{ $group: { _id: null, total: { $sum: '$views' } } }]);
    const totalLikes = await Blog.aggregate([{ $group: { _id: null, total: { $sum: { $size: { $ifNull: ['$likes', []] } } } } }]);

    // Top 5 blogs by views
    const topByViews = await Blog.find({ isPublished: true })
      .sort({ views: -1 })
      .limit(5)
      .select('title views category');

    // Category breakdown
    const categoryBreakdown = await Blog.aggregate([
      { $match: { isPublished: true } },
      { $group: { _id: '$category', count: { $sum: 1 }, totalViews: { $sum: '$views' } } },
      { $sort: { count: -1 } }
    ]);

    res.json({
      success: true,
      analytics: {
        totalUsers, totalReaders, totalWriters, pendingWriters,
        totalBlogs,
        totalViews: totalViews[0]?.total || 0,
        totalLikes: totalLikes[0]?.total || 0,
        topByViews,
        categoryBreakdown
      }
    });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};
