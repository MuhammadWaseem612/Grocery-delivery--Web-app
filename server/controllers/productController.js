/**
 * productController.js — Product CRUD + Search + Filters
 * Also logs UserBehavior for the AI recommendation engine
 */
const Product       = require('../models/Product');
const UserBehavior  = require('../models/UserBehavior');
const { AppError }  = require('../middleware/errorHandler');

// @route  GET /api/products
// @desc   List products with search, filter, sort, pagination
// @access Public
const getProducts = async (req, res, next) => {
  try {
    const { search, category, minPrice, maxPrice, sort, page = 1, limit = 12, featured } = req.query;

    let query = { isActive: true };
    if (search)          query.$text        = { $search: search };
    if (category)        query.category     = category;
    if (featured === 'true') query.isFeatured = true;
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    let sortOption = { createdAt: -1 };
    if (sort === 'price_asc')  sortOption = { price: 1 };
    if (sort === 'price_desc') sortOption = { price: -1 };
    if (sort === 'rating')     sortOption = { 'ratings.average': -1 };

    const skip = (Number(page) - 1) * Number(limit);
    const [products, total] = await Promise.all([
      Product.find(query).populate('category', 'name slug').sort(sortOption).skip(skip).limit(Number(limit)),
      Product.countDocuments(query)
    ]);

    res.status(200).json({
      success: true,
      data: products,
      pagination: {
        currentPage: Number(page),
        totalPages:  Math.ceil(total / Number(limit)),
        totalProducts: total,
        hasNextPage:   Number(page) < Math.ceil(total / Number(limit)),
        hasPrevPage:   Number(page) > 1
      }
    });
  } catch (error) { next(error); }
};

// @route  GET /api/products/:id
// @desc   Get single product + log view for AI
// @access Public
const getProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id).populate('category', 'name slug description');
    if (!product || !product.isActive) return next(new AppError('Product not found', 404));

    // Log view behavior for AI (only if user is authenticated)
    if (req.user) {
      await UserBehavior.create({ user: req.user._id, product: product._id, interactionType: 'view', score: 1 });
    }

    res.status(200).json({ success: true, data: product });
  } catch (error) { next(error); }
};

// @route  POST /api/products (Admin)
const createProduct = async (req, res, next) => {
  try {
    const product = await Product.create(req.body);
    await product.populate('category', 'name slug');
    res.status(201).json({ success: true, message: 'Product created', data: product });
  } catch (error) { next(error); }
};

// @route  PUT /api/products/:id (Admin)
const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }).populate('category', 'name slug');
    if (!product) return next(new AppError('Product not found', 404));
    res.status(200).json({ success: true, message: 'Product updated', data: product });
  } catch (error) { next(error); }
};

// @route  DELETE /api/products/:id (Admin)
const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!product) return next(new AppError('Product not found', 404));
    res.status(200).json({ success: true, message: 'Product deactivated' });
  } catch (error) { next(error); }
};

// @route  GET /api/products/featured
const getFeaturedProducts = async (req, res, next) => {
  try {
    const products = await Product.find({ isFeatured: true, isActive: true }).populate('category', 'name slug').limit(8);
    res.status(200).json({ success: true, data: products });
  } catch (error) { next(error); }
};

module.exports = { getProducts, getProduct, createProduct, updateProduct, deleteProduct, getFeaturedProducts };
