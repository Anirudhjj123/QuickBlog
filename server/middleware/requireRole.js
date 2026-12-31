// requireRole(...roles) — call AFTER auth middleware
// Example: router.get('/admin-only', auth, requireRole('admin'), handler)
// Example: router.post('/writer-or-admin', auth, requireRole('writer','admin'), handler)

const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: "Not authenticated" });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required role: ${roles.join(' or ')}`
      });
    }
    next();
  };
};

export default requireRole;
