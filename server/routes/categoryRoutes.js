const express  = require('express');
const router   = express.Router();
const { getCategories, getCategory, createCategory, updateCategory, deleteCategory } = require('../controllers/categoryController');
const { protect }   = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/adminMiddleware');

router.get ('/',     getCategories);                              // GET  /api/categories
router.get ('/:id',  getCategory);                                // GET  /api/categories/:id
router.post('/',     protect, adminOnly, createCategory);         // POST /api/categories
router.put ('/:id',  protect, adminOnly, updateCategory);         // PUT  /api/categories/:id
router.delete('/:id',protect, adminOnly, deleteCategory);        // DEL  /api/categories/:id

module.exports = router;
