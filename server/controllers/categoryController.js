/**
 * categoryController.js — Category CRUD
 */
const Category = require('../models/Category');
const Product  = require('../models/Product');
const { AppError } = require('../middleware/errorHandler');

// @route  GET /api/categories
const getCategories = async (req, res, next) => {
  try {
    const categories = await Category.find({ isActive: true }).sort({ name: 1 });
    res.status(200).json({ success: true, count: categories.length, data: categories });
  } catch (error) { next(error); }
};

// @route  GET /api/categories/:id
const getCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) return next(new AppError('Category not found', 404));
    res.status(200).json({ success: true, data: category });
  } catch (error) { next(error); }
};

// @route  POST /api/categories (Admin)
const createCategory = async (req, res, next) => {
  try {
    const category = await Category.create(req.body);
    res.status(201).json({ success: true, message: 'Category created', data: category });
  } catch (error) { next(error); }
};

// @route  PUT /api/categories/:id (Admin)
const updateCategory = async (req, res, next) => {
  try {
    const category = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!category) return next(new AppError('Category not found', 404));
    res.status(200).json({ success: true, message: 'Category updated', data: category });
  } catch (error) { next(error); }
};

// @route  DELETE /api/categories/:id (Admin)
const deleteCategory = async (req, res, next) => {
  try {
    // Check if any products use this category
    const productCount = await Product.countDocuments({ category: req.params.id });
    if (productCount > 0) {
      return next(new AppError(`Cannot delete — ${productCount} products use this category`, 400));
    }
    await Category.findByIdAndUpdate(req.params.id, { isActive: false });
    res.status(200).json({ success: true, message: 'Category deactivated' });
  } catch (error) { next(error); }
};

module.exports = { getCategories, getCategory, createCategory, updateCategory, deleteCategory };
