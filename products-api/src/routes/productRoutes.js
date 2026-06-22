const express = require('express');
const router  = express.Router();

const {
  getAllProducts,
  getProductById,
  createProduct,
  updateSpecifications,
  searchProducts,
} = require('../controllers/productController');

router.get('/search', searchProducts);

router.get('/',    getAllProducts);
router.get('/:id', getProductById);
router.post('/',   createProduct);

router.patch('/:id/specifications', updateSpecifications);

module.exports = router;
