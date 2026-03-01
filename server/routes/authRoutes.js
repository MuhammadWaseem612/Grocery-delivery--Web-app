/**
 * authRoutes.js — Auth Endpoints
 * Base: /api/auth
 */
const express  = require('express');
const router   = express.Router();
const { register, login, getMe, updateProfile, changePassword, createAdmin } = require('../controllers/authController');
const { protect }   = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/adminMiddleware');

router.post('/register',        register);                        // POST /api/auth/register
router.post('/login',           login);                           // POST /api/auth/login
router.get ('/me',              protect, getMe);                  // GET  /api/auth/me
router.put ('/update-profile',  protect, updateProfile);          // PUT  /api/auth/update-profile
router.put ('/change-password', protect, changePassword);         // PUT  /api/auth/change-password
router.post('/admin/create',    protect, adminOnly, createAdmin); // POST /api/auth/admin/create

module.exports = router;
