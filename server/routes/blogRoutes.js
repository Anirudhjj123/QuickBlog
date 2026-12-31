import express from 'express';
import {
  addBlog,
  addComment,
  deleteBlogById,
  getAllBlogs,
  getBlogById,
  getBlogComments,
  togglePublish,
  generateBlogDescription,
  toggleLike,
  subscribeNewsletter,
  approveBlog,
  rejectBlog,
  getPendingBlogs
} from '../controllers/blogController.js';
import upload from '../middleware/multer.js';
import auth from '../middleware/auth.js';
import requireRole from '../middleware/requireRole.js';

const blogRouter = express.Router();

// ─── Public ────────────────────────────────────────────────────────────────
blogRouter.get('/all', getAllBlogs);
blogRouter.get('/:blogId', getBlogById);
blogRouter.post('/comments', getBlogComments);
blogRouter.post('/subscribe', subscribeNewsletter);

// ─── Auth required (any logged-in user) ───────────────────────────────────
blogRouter.post('/add-comment', addComment);
blogRouter.post('/like', auth, toggleLike);

// ─── Admin only ────────────────────────────────────────────────────────────
blogRouter.post('/add', upload.single('image'), auth, requireRole('admin'), addBlog);
blogRouter.post('/generate', generateBlogDescription);
blogRouter.post('/delete', auth, requireRole('admin'), deleteBlogById);
blogRouter.post('/toggle-publish', auth, requireRole('admin'), togglePublish);

export default blogRouter;