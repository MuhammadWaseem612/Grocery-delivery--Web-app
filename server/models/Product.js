/**
 * Product.js — Product Schema
 * Text index enables full-text search across name, description, tags
 */
const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name:         { type: String, required: [true, 'Product name is required'], trim: true },
  description:  { type: String, required: [true, 'Description is required'] },
  price:        { type: Number, required: [true, 'Price is required'], min: [0, 'Price cannot be negative'] },
  originalPrice:{ type: Number },   // For showing discounts
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: [true, 'Category is required']
  },
  images:  [{ type: String }],      // Array of image URLs
  stock: {
    type: Number,
    required: true,
    min: [0, 'Stock cannot be negative'],
    default: 0
  },
  unit:  { type: String, required: true },  // "500g", "1kg", "1L", "dozen"
  brand: { type: String, trim: true },
  tags:  [String],   // ["organic","fresh","local"] — used by AI recommender

  nutritionInfo: {
    calories: Number,
    protein:  Number,
    carbs:    Number,
    fat:      Number
  },
  ratings: {
    average: { type: Number, default: 0 },
    count:   { type: Number, default: 0 }
  },
  isActive:   { type: Boolean, default: true },
  isFeatured: { type: Boolean, default: false }
}, { timestamps: true });

// Full-text search index
productSchema.index({ name: 'text', description: 'text', tags: 'text' });

module.exports = mongoose.model('Product', productSchema);
