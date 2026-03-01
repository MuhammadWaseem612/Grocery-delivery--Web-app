/**
 * UserBehavior.js — AI Recommendation Data Collection
 *
 * This schema is the CORE of the AI recommendation system.
 * Every user interaction (view, click, add_to_cart, purchase) is logged here
 * with a weight score used in collaborative and content-based filtering.
 *
 * Interaction Weight Scale:
 *   view         = 1  (weak signal)
 *   click        = 2
 *   add_to_cart  = 3  (moderate signal)
 *   wishlist     = 4
 *   purchase     = 5  (strongest signal)
 */
const mongoose = require('mongoose');

const userBehaviorSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  interactionType: {
    type: String,
    enum: ['view', 'click', 'add_to_cart', 'purchase', 'wishlist'],
    required: true
  },
  // Numeric weight used in recommendation scoring
  score: { type: Number, default: 1 },
  sessionId: String   // Groups interactions by browsing session
}, { timestamps: true });

// Compound index for fast AI recommendation queries
userBehaviorSchema.index({ user: 1, product: 1 });
userBehaviorSchema.index({ interactionType: 1 });

module.exports = mongoose.model('UserBehavior', userBehaviorSchema);
