import express from 'express';
import { register, login, getProfile, updateProfile } from '../controllers/authController.js';
import auth from '../middleware/auth.js';

const authRouter = express.Router();

authRouter.post('/register', register);
authRouter.post('/login', login);
authRouter.get('/profile', auth, getProfile);
authRouter.put('/profile', auth, updateProfile);

export default authRouter;
