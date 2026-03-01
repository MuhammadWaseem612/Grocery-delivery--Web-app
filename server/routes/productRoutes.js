const express  = require('express');
const router   = express.Router();
const { getProducts, getProduct, createProduct, updateProduct, deleteProduct, getFeaturedProducts } = require('../controllers/productController');
const { protect }   = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/adminMiddleware');

router.get('/',          getProducts);
router.get('/featured',  getFeaturedProducts);
router.get('/:id',       protect, getProduct);              // protect optional — logs view if logged in
router.post('/',         protect, adminOnly, createProduct);
router.put('/:id',       protect, adminOnly, updateProduct);
router.delete('/:id',   protect, adminOnly, deleteProduct);

module.exports = router;
