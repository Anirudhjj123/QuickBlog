import express from 'express';
import { getMyBlogs, getWriterStats, createBlog, updateBlog, submitForReview, deleteMyBlog } from '../controllers/writerController.js';
import auth from '../middleware/auth.js';
import requireRole from '../middleware/requireRole.js';
import upload from '../middleware/multer.js';

const writerRouter = express.Router();

// All writer routes require auth + writer or admin role
writerRouter.use(auth, requireRole('writer', 'admin'));

writerRouter.get('/my-blogs', getMyBlogs);
writerRouter.get('/stats', getWriterStats);
writerRouter.post('/create', upload.single('image'), createBlog);
writerRouter.put('/update/:id', upload.single('image'), updateBlog);
writerRouter.post('/submit', submitForReview);
writerRouter.post('/delete', deleteMyBlog);

export default writerRouter;
