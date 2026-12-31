import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// ─── Generate JWT token ────────────────────────────────────────────────────
const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
};

// ─── Register (Reader or Writer) ───────────────────────────────────────────
export const register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) {
      return res.json({ success: false, message: 'All fields are required' });
    }

    const allowedRoles = ['reader', 'writer'];
    const assignedRole = allowedRoles.includes(role) ? role : 'reader';

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.json({ success: false, message: 'Email already registered' });
    }

    // Writers need admin approval before they can create posts
    const isApproved = assignedRole === 'reader' ? true : false;

    const user = await User.create({ name, email, password, role: assignedRole, isApproved });
    const token = generateToken(user);

    res.json({
      success: true,
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role, isApproved: user.isApproved }
    });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// ─── Login (All roles) ─────────────────────────────────────────────────────
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.json({ success: false, message: 'Email and password are required' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.json({ success: false, message: 'Invalid credentials' });
    }

    if (!user.isActive) {
      return res.json({ success: false, message: 'Account has been deactivated' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.json({ success: false, message: 'Invalid credentials' });
    }

    const token = generateToken(user);
    res.json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        bio: user.bio,
        isApproved: user.isApproved
      }
    });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// ─── Get Profile ───────────────────────────────────────────────────────────
export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select('-password')
      .populate('bookmarks', 'title subTitle image category createdAt');
    if (!user) return res.json({ success: false, message: 'User not found' });
    res.json({ success: true, user });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// ─── Update Profile ────────────────────────────────────────────────────────
export const updateProfile = async (req, res) => {
  try {
    const { name, bio, avatar } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name, bio, avatar },
      { new: true, select: '-password' }
    );
    res.json({ success: true, user });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// ─── Seed Admin (called once on server start) ──────────────────────────────
export const seedAdmin = async () => {
  try {
    const adminEmail = process.env.ADMIN_EMAIL;
    const adminPassword = process.env.ADMIN_PASSWORD;
    if (!adminEmail || !adminPassword) return;

    const existing = await User.findOne({ email: adminEmail });
    if (!existing) {
      await User.create({
        name: 'Admin',
        email: adminEmail,
        password: adminPassword,
        role: 'admin',
        isApproved: true,
        isActive: true
      });
      console.log('✅ Admin user seeded to database');
    }
  } catch (error) {
    console.log('Admin seed error:', error.message);
  }
};
