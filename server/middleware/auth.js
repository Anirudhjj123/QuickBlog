import jwt from "jsonwebtoken";
import User from "../models/User.js";

// ─── Main auth middleware ──────────────────────────────────────────────────
// Verifies JWT, attaches req.user = { id, role, email, name }
// Supports both legacy admin tokens (email-only payload) and new user tokens
const auth = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ success: false, message: "No token provided" });
  }
  if (!authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ success: false, message: "Invalid token format" });
  }

  try {
    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // New user-based tokens have an `id` field
    if (decoded.id) {
      const user = await User.findById(decoded.id).select("-password");
      if (!user) return res.status(401).json({ success: false, message: "User not found" });
      if (!user.isActive) return res.status(403).json({ success: false, message: "Account deactivated" });
      req.user = user;
    } else {
      // Legacy admin token — hardcoded admin (backward compat)
      req.user = { role: 'admin', email: decoded.email, name: 'Admin', id: null };
    }

    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: "Invalid or expired token" });
  }
};

export default auth;