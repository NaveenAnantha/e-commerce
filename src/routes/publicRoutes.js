import express from 'express';
import {
  getPublicProducts,
  getPublicProductById,
  getPublicBrands,
  getPublicCategories,
  getPublicStores,
  getPublicNearbyStores,
  getPublicStoreById,
  searchProducts,
  getFeaturedProducts,
  getProductsByCategory,
  getProductsByBrand
} from '../controllers/publicController.js';

const router = express.Router();

// Root API endpoint
router.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'E-Commerce API is running!',
    version: '1.0.0',
    endpoints: {
      products: '/api/products',
      brands: '/api/brands',
      categories: '/api/categories',
      stores: '/api/stores',
      admin: '/api/admin',
      customers: '/api/customers',
      cart: '/api/cart',
      orders: '/api/orders',
      payment: '/api/payment',
      notifications: '/api/notifications'
    },
    documentation: 'See README.md for complete API documentation',
    timestamp: new Date().toISOString()
  });
});

// Public product routes
router.get('/products', getPublicProducts);
router.get('/products/featured', getFeaturedProducts);
router.get('/products/search', searchProducts);
router.get('/products/category/:categoryId', getProductsByCategory);
router.get('/products/brand/:brandId', getProductsByBrand);
router.get('/products/:id', getPublicProductById);

// Public brand routes
router.get('/brands', getPublicBrands);

// Public category routes
router.get('/categories', getPublicCategories);

// Public store routes
router.get('/stores', getPublicStores);
router.get('/stores/nearby', getPublicNearbyStores);
router.get('/stores/:id', getPublicStoreById);

export default router;
