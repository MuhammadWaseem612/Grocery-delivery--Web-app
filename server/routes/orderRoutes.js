const express = require('express');
const router  = express.Router();
const { placeOrder, createStripePayment, getMyOrders, getOrder, cancelOrder } = require('../controllers/orderController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);  // All order routes require login

router.post('/',               placeOrder);
router.post('/stripe-payment', createStripePayment);
router.get ('/my-orders',      getMyOrders);
router.get ('/:id',            getOrder);
router.put ('/:id/cancel',     cancelOrder);

module.exports = router;
