/**
 * adminMiddleware.js — Role-Based Access Control
 * Must be used AFTER protect middleware
 * Usage: router.delete("/product/:id", protect, adminOnly, controller)
 */

const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    return next();
  }
  return res.status(403).json({
    success: false,
    message: 'Access denied — Admin privileges required'
  });
};

const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Role "${req.user.role}" is not authorized for this route`
      });
    }
    next();
  };
};

module.exports = { adminOnly, authorizeRoles };
