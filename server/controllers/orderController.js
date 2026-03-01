/**
 * orderController.js — Order Placement, Tracking & Stripe Payment
 * Deducts stock, logs purchase behavior for AI, handles COD + Stripe
 */
const Order         = require('../models/Order');
const Cart          = require('../models/Cart');
const Product       = require('../models/Product');
const UserBehavior  = require('../models/UserBehavior');
const stripe        = require('../config/stripe');
const { AppError }  = require('../middleware/errorHandler');

// @route  POST /api/orders
// @desc   Place order from current cart
// @access Private
const placeOrder = async (req, res, next) => {
  try {
    const { shippingAddress, paymentMethod, notes } = req.body;

    const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
    if (!cart || cart.items.length === 0) return next(new AppError('Your cart is empty', 400));

    // Validate stock for all items before placing order
    const outOfStock = cart.items.filter(item => item.product.stock < item.quantity);
    if (outOfStock.length > 0) {
      const names = outOfStock.map(i => `${i.product.name} (${i.product.stock} left)`).join(', ');
      return next(new AppError(`Out of stock: ${names}`, 400));
    }

    // Build order items with price snapshot
    const orderItems = cart.items.map(item => ({
      product:  item.product._id,
      name:     item.product.name,    // Snapshot — won't change if product price updates later
      price:    item.product.price,
      quantity: item.quantity,
      image:    item.product.images[0] || ''
    }));

    const subtotal    = orderItems.reduce((s, i) => s + i.price * i.quantity, 0);
    const deliveryFee = subtotal > 50 ? 0 : 5;   // Free delivery on orders > $50
    const totalAmount = parseFloat((subtotal + deliveryFee).toFixed(2));

    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      shippingAddress,
      paymentMethod,
      totalAmount,
      deliveryFee,
      notes,
      statusHistory:     [{ status: 'pending', note: 'Order placed successfully' }],
      estimatedDelivery: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000)  // +3 days
    });

    // Deduct stock atomically for all products
    await Promise.all(cart.items.map(item =>
      Product.findByIdAndUpdate(item.product._id, { $inc: { stock: -item.quantity } })
    ));

    // Log purchase behavior for AI (score 5 = highest weight)
    await Promise.all(cart.items.map(item =>
      UserBehavior.create({ user: req.user._id, product: item.product._id, interactionType: 'purchase', score: 5 })
    ));

    // Clear the cart after successful order
    await Cart.findOneAndUpdate({ user: req.user._id }, { items: [] });

    res.status(201).json({ success: true, message: 'Order placed successfully!', data: order });
  } catch (error) { next(error); }
};

// @route  POST /api/orders/stripe-payment
// @desc   Create Stripe PaymentIntent (client gets clientSecret)
// @access Private
const createStripePayment = async (req, res, next) => {
  try {
    const { amount } = req.body;
    const paymentIntent = await stripe.paymentIntents.create({
      amount:   Math.round(amount * 100),   // Stripe works in cents
      currency: 'usd',
      metadata: { userId: req.user._id.toString() }
    });
    res.status(200).json({ success: true, clientSecret: paymentIntent.client_secret });
  } catch (error) { next(error); }
};

// @route  GET /api/orders/my-orders
const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .populate('items.product', 'name images');
    res.status(200).json({ success: true, count: orders.length, data: orders });
  } catch (error) { next(error); }
};

// @route  GET /api/orders/:id
const getOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('user', 'name email phone')
      .populate('items.product', 'name images category');
    if (!order) return next(new AppError('Order not found', 404));

    // Users can only view their own orders; admins can view all
    if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return next(new AppError('Not authorized to view this order', 403));
    }
    res.status(200).json({ success: true, data: order });
  } catch (error) { next(error); }
};

// @route  PUT /api/orders/:id/cancel
const cancelOrder = async (req, res, next) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
    if (!order) return next(new AppError('Order not found', 404));
    if (!['pending', 'confirmed'].includes(order.orderStatus)) {
      return next(new AppError(`Cannot cancel — order is already ${order.orderStatus}`, 400));
    }
    // Restore stock
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } });
    }
    order.orderStatus = 'cancelled';
    order.statusHistory.push({ status: 'cancelled', note: 'Cancelled by customer' });
    await order.save();
    res.status(200).json({ success: true, message: 'Order cancelled', data: order });
  } catch (error) { next(error); }
};

module.exports = { placeOrder, createStripePayment, getMyOrders, getOrder, cancelOrder };
