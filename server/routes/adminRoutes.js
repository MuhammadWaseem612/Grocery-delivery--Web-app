const express = require('express');
const router  = express.Router();
const { getDashboardStats, getAllOrders, updateOrderStatus, getAllUsers, getAllProducts } = require('../controllers/adminController');
const { protect }   = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/adminMiddleware');

router.use(protect, adminOnly);  // ALL admin routes require admin role

router.get('/dashboard',             getDashboardStats);
router.get('/orders',                getAllOrders);
router.put('/orders/:id/status',     updateOrderStatus);
router.get('/users',                 getAllUsers);
router.get('/products',              getAllProducts);

module.exports = router;
