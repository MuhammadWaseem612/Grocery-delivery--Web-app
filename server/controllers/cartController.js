/**
 * cartController.js — Shopping Cart Management
 * Validates stock on add and logs add_to_cart behavior for AI
 */
const Cart          = require('../models/Cart');
const Product       = require('../models/Product');
const UserBehavior  = require('../models/UserBehavior');
const { AppError }  = require('../middleware/errorHandler');

// @route  GET /api/cart
const getCart = async (req, res, next) => {
  try {
    let cart = await Cart.findOne({ user: req.user._id })
      .populate('items.product', 'name price images stock unit isActive');

    if (!cart) return res.status(200).json({ success: true, data: { items: [], total: 0 } });

    // Remove deactivated products from cart view
    cart.items = cart.items.filter(item => item.product && item.product.isActive);

    const total    = cart.items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
    const itemCount = cart.items.reduce((sum, item) => sum + item.quantity, 0);

    res.status(200).json({
      success: true,
      data: { _id: cart._id, items: cart.items, total: parseFloat(total.toFixed(2)), itemCount }
    });
  } catch (error) { next(error); }
};

// @route  POST /api/cart/add
const addToCart = async (req, res, next) => {
  try {
    const { productId, quantity = 1 } = req.body;

    const product = await Product.findById(productId);
    if (!product || !product.isActive) return next(new AppError('Product not found', 404));
    if (product.stock < quantity)      return next(new AppError(`Only ${product.stock} units available`, 400));

    let cart = await Cart.findOne({ user: req.user._id }) || new Cart({ user: req.user._id, items: [] });

    const idx = cart.items.findIndex(item => item.product.toString() === productId);
    if (idx > -1) {
      const newQty = cart.items[idx].quantity + quantity;
      if (newQty > product.stock) return next(new AppError(`Cannot add more — only ${product.stock} available`, 400));
      cart.items[idx].quantity = newQty;
    } else {
      cart.items.push({ product: productId, quantity });
    }

    await cart.save();

    // Log for AI recommendation engine (score 3 = strong purchase signal)
    await UserBehavior.create({ user: req.user._id, product: productId, interactionType: 'add_to_cart', score: 3 });

    await cart.populate('items.product', 'name price images stock unit');
    res.status(200).json({ success: true, message: 'Item added to cart', data: cart });
  } catch (error) { next(error); }
};

// @route  PUT /api/cart/update
const updateCartItem = async (req, res, next) => {
  try {
    const { productId, quantity } = req.body;
    if (quantity < 1) return next(new AppError('Quantity must be at least 1', 400));

    const product = await Product.findById(productId);
    if (quantity > product.stock) return next(new AppError(`Only ${product.stock} units available`, 400));

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return next(new AppError('Cart not found', 404));

    const idx = cart.items.findIndex(item => item.product.toString() === productId);
    if (idx === -1) return next(new AppError('Item not in cart', 404));

    cart.items[idx].quantity = quantity;
    await cart.save();
    await cart.populate('items.product', 'name price images stock unit');
    res.status(200).json({ success: true, message: 'Cart updated', data: cart });
  } catch (error) { next(error); }
};

// @route  DELETE /api/cart/remove/:productId
const removeFromCart = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return next(new AppError('Cart not found', 404));
    cart.items = cart.items.filter(item => item.product.toString() !== req.params.productId);
    await cart.save();
    await cart.populate('items.product', 'name price images stock unit');
    res.status(200).json({ success: true, message: 'Item removed', data: cart });
  } catch (error) { next(error); }
};

// @route  DELETE /api/cart/clear
const clearCart = async (req, res, next) => {
  try {
    await Cart.findOneAndUpdate({ user: req.user._id }, { items: [] });
    res.status(200).json({ success: true, message: 'Cart cleared' });
  } catch (error) { next(error); }
};

module.exports = { getCart, addToCart, updateCartItem, removeFromCart, clearCart };
