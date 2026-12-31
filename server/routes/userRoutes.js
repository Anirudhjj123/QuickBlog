import express from 'express';
import { toggleBookmark } from '../controllers/userController.js';
import auth from '../middleware/auth.js';

const userRouter = express.Router();

// All user routes require authentication
userRouter.post('/bookmark', auth, toggleBookmark);

export default userRouter;
