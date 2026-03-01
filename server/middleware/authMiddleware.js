/**
 * authMiddleware.js — JWT Authentication Guard
 * Verifies Bearer token and attaches user to req.user
 */
const User = require('../models/User');
const { verifyToken } = require('../utils/generateToken');

const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized — no token provided' });
  }

  try {
    const decoded = verifyToken(token);
    req.user = await User.findById(decoded.id).select('-password');

    if (!req.user) {
      return res.status(401).json({ success: false, message: 'User no longer exists' });
    }
    if (!req.user.isActive) {
      return res.status(401).json({ success: false, message: 'Account has been deactivated' });
    }

    next();
  } catch (error) {
    let message = 'Not authorized — invalid token';
    if (error.name === 'TokenExpiredError')  message = 'Session expired — please login again';
    if (error.name === 'JsonWebTokenError')  message = 'Invalid token — please login again';
    return res.status(401).json({ success: false, message });
  }
};

module.exports = { protect };
