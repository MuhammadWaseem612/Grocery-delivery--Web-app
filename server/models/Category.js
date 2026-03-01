/**
 * Category.js — Product Category Schema
 * Auto-generates slug from name for SEO-friendly URLs
 */
const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema({
  name:        { type: String, required: [true, 'Category name is required'], unique: true, trim: true },
  description: { type: String, trim: true },
  image:       { type: String, default: '' },
  slug:        { type: String, unique: true },   // e.g. "dairy-products"
  isActive:    { type: Boolean, default: true }
}, { timestamps: true });

// Auto-generate slug from name before saving
categorySchema.pre('save', function(next) {
  this.slug = this.name.toLowerCase().replace(/\s+/g, '-');
  next();
});

module.exports = mongoose.model('Category', categorySchema);
