/**
 * Order.js — Order Schema
 * Stores price snapshots so historical orders are never affected by price changes
 */
const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

  // Each item stores a snapshot of name/price at time of order
  items: [{
    product:  { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    name:     String,    // Snapshot
    price:    Number,    // Snapshot
    quantity: { type: Number, required: true, min: 1 },
    image:    String
  }],

  shippingAddress: {
    street:      { type: String, required: true },
    city:        { type: String, required: true },
    zipCode:     String,
    coordinates: { lat: Number, lng: Number }
  },

  paymentMethod: {
    type: String,
    enum: ['cash_on_delivery', 'stripe'],
    required: true
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed', 'refunded'],
    default: 'pending'
  },
  stripePaymentIntentId: String,   // Stored when Stripe is used

  orderStatus: {
    type: String,
    enum: ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'],
    default: 'pending'
  },

  // Full history of status changes for order tracking timeline
  statusHistory: [{
    status:    String,
    timestamp: { type: Date, default: Date.now },
    note:      String
  }],

  totalAmount:       { type: Number, required: true },
  deliveryFee:       { type: Number, default: 0 },
  discount:          { type: Number, default: 0 },
  estimatedDelivery: Date,
  deliveredAt:       Date,
  notes:             String    // Special delivery instructions
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);
