import express from 'express';
import {
  adminLogin,
  approveCommentById,
  deleteCommentById,
  getAllBlogsAdmin,
  getAllComments,
  getDashboard
} from '../controllers/adminController.js';
import {
  getAllUsers,
  approveWriter,
  rejectWriter,
  toggleUserStatus,
  deleteUser,
  getPendingWriters,
  getAnalytics
} from '../controllers/userController.js';
import {
  approveBlog,
  rejectBlog,
  getPendingBlogs
} from '../controllers/blogController.js';
import auth from '../middleware/auth.js';
import requireRole from '../middleware/requireRole.js';
import Newsletter from '../models/Newsletter.js';

const adminRouter = express.Router();

// ─── Public ────────────────────────────────────────────────────────────────
adminRouter.post('/login', adminLogin);

// ─── Protected (Admin only) ────────────────────────────────────────────────
adminRouter.use(auth, requireRole('admin'));

// Dashboard & Stats
adminRouter.get('/dashboard', getDashboard);
adminRouter.get('/analytics', getAnalytics);

// Blog management
adminRouter.get('/blogs', getAllBlogsAdmin);
adminRouter.get('/pending-blogs', getPendingBlogs);
adminRouter.post('/approve-blog', approveBlog);
adminRouter.post('/reject-blog', rejectBlog);

// Comment management
adminRouter.get('/comments', getAllComments);
adminRouter.post('/delete-comment', deleteCommentById);
adminRouter.post('/approve-comment', approveCommentById);

// User management
adminRouter.get('/users', getAllUsers);
adminRouter.get('/pending-writers', getPendingWriters);
adminRouter.post('/approve-writer', approveWriter);
adminRouter.post('/reject-writer', rejectWriter);
adminRouter.post('/toggle-user-status', toggleUserStatus);
adminRouter.post('/delete-user', deleteUser);

// Newsletter
adminRouter.get('/newsletter', async (req, res) => {
  try {
    const subscribers = await Newsletter.find({ isSubscribed: true }).sort({ subscribedAt: -1 });
    const total = await Newsletter.countDocuments({ isSubscribed: true });
    res.json({ success: true, subscribers, total });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
});

export default adminRouter;