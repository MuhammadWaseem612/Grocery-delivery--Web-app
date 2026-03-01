/**
 * stripe.js — Stripe Payment Gateway Configuration
 * Uses test mode keys from .env
 */
const Stripe = require('stripe');
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
module.exports = stripe;
