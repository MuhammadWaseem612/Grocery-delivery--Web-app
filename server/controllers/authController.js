/**
 * authController.js — Authentication Controller
 * Handles: register, login, profile, password change, admin creation
 */
const User = require('../models/User');
const { generateToken } = require('../utils/generateToken');
const { AppError } = require('../middleware/errorHandler');

// Helper: build and send JWT response
const sendTokenResponse = (user, statusCode, res) => {
  const token = generateToken(user._id, user.role);
  res.status(statusCode).json({
    success: true,
    token,
    user: {
      _id:       user._id,
      name:      user.name,
      email:     user.email,
      role:      user.role,
      phone:     user.phone,
      addresses: user.addresses
    }
  });
};

// @route  POST /api/auth/register
// @desc   Register new user
// @access Public
const register = async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;
    if (!name || !email || !password) {
      return next(new AppError('Please provide name, email, and password', 400));
    }
    const existing = await User.findOne({ email });
    if (existing) return next(new AppError('Email already registered', 409));
    const user = await User.create({ name, email, password, phone });
    sendTokenResponse(user, 201, res);
  } catch (error) { next(error); }
};

// @route  POST /api/auth/login
// @desc   Login and return JWT
// @access Public
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return next(new AppError('Please provide email and password', 400));
    const user = await User.findOne({ email }).select('+password');
    if (!user) return next(new AppError('Invalid email or password', 401));
    if (!user.isActive) return next(new AppError('Account deactivated. Contact support.', 401));
    const isMatch = await user.comparePassword(password);
    if (!isMatch) return next(new AppError('Invalid email or password', 401));
    sendTokenResponse(user, 200, res);
  } catch (error) { next(error); }
};

// @route  GET /api/auth/me
// @desc   Get current user profile
// @access Private
const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    res.status(200).json({ success: true, user });
  } catch (error) { next(error); }
};

// @route  PUT /api/auth/update-profile
// @desc   Update name, phone, addresses
// @access Private
const updateProfile = async (req, res, next) => {
  try {
    const { name, phone, addresses } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name, phone, addresses },
      { new: true, runValidators: true }
    );
    res.status(200).json({ success: true, message: 'Profile updated', user });
  } catch (error) { next(error); }
};

// @route  PUT /api/auth/change-password
// @desc   Change password (requires current password)
// @access Private
const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return next(new AppError('Please provide current and new password', 400));
    }
    if (newPassword.length < 6) {
      return next(new AppError('New password must be at least 6 characters', 400));
    }
    const user = await User.findById(req.user._id).select('+password');
    if (!await user.comparePassword(currentPassword)) {
      return next(new AppError('Current password is incorrect', 401));
    }
    user.password = newPassword;
    await user.save();
    sendTokenResponse(user, 200, res);
  } catch (error) { next(error); }
};

// @route  POST /api/auth/admin/create
// @desc   Create admin account (admin only)
// @access Private + Admin
const createAdmin = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (await User.findOne({ email })) return next(new AppError('Email already registered', 409));
    const admin = await User.create({ name, email, password, role: 'admin' });
    res.status(201).json({
      success: true,
      message: 'Admin created',
      user: { _id: admin._id, name: admin.name, email: admin.email, role: admin.role }
    });
  } catch (error) { next(error); }
};

module.exports = { register, login, getMe, updateProfile, changePassword, createAdmin };
