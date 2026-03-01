/**
 * adminController.js — Admin Dashboard, Order Management, User Management
 */
const Order    = require('../models/Order');
const User     = require('../models/User');
const Product  = require('../models/Product');
const Category = require('../models/Category');
const { AppError } = require('../middleware/errorHandler');

// @route  GET /api/admin/dashboard
const getDashboardStats = async (req, res, next) => {
  try {
    const [totalOrders, totalUsers, totalProducts, revenueData, recentOrders, ordersByStatus, lowStockProducts] =
      await Promise.all([
        Order.countDocuments(),
        User.countDocuments({ role: 'user' }),
        Product.countDocuments({ isActive: true }),
        Order.aggregate([{ $match: { paymentStatus: 'paid' } }, { $group: { _id: null, total: { $sum: '$totalAmount' } } }]),
        Order.find().populate('user', 'name email').sort({ createdAt: -1 }).limit(5),
        Order.aggregate([{ $group: { _id: '$orderStatus', count: { $sum: 1 } } }]),
        Product.find({ stock: { $lt: 10 }, isActive: true }).select('name stock unit').limit(10)
      ]);

    res.status(200).json({
      success: true,
      data: {
        stats: {
          totalOrders,
          totalUsers,
          totalProducts,
          totalRevenue: revenueData[0]?.total || 0
        },
        recentOrders,
        ordersByStatus,
        lowStockProducts
      }
    });
  } catch (error) { next(error); }
};

// @route  GET /api/admin/orders
const getAllOrders = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const query = status ? { orderStatus: status } : {};
    const [orders, total] = await Promise.all([
      Order.find(query)
        .populate('user', 'name email phone')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(Number(limit)),
      Order.countDocuments(query)
    ]);
    res.status(200).json({ success: true, data: orders, total });
  } catch (error) { next(error); }
};

// @route  PUT /api/admin/orders/:id/status
const updateOrderStatus = async (req, res, next) => {
  try {
    const { status, note } = req.body;
    const valid = ['pending','confirmed','processing','shipped','delivered','cancelled'];
    if (!valid.includes(status)) return next(new AppError('Invalid order status', 400));

    const order = await Order.findById(req.params.id);
    if (!order) return next(new AppError('Order not found', 404));

    order.orderStatus = status;
    order.statusHistory.push({ status, note: note || `Status updated to ${status}` });

    if (status === 'delivered') {
      order.deliveredAt = new Date();
      if (order.paymentMethod === 'cash_on_delivery') order.paymentStatus = 'paid';
    }

    await order.save();
    res.status(200).json({ success: true, message: 'Order status updated', data: order });
  } catch (error) { next(error); }
};

// @route  GET /api/admin/users
const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find({ role: 'user' }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: users.length, data: users });
  } catch (error) { next(error); }
};

// @route  GET /api/admin/products (with full list including inactive)
const getAllProducts = async (req, res, next) => {
  try {
    const products = await Product.find().populate('category', 'name').sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: products.length, data: products });
  } catch (error) { next(error); }
};

module.exports = { getDashboardStats, getAllOrders, updateOrderStatus, getAllUsers, getAllProducts };
