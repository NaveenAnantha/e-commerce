import express from 'express';
import {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  createBrand,
  getBrands,
  getBrandById,
  updateBrand,
  deleteBrand,
  createCategory,
  getCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,
  productValidation,
  brandValidation,
  categoryValidation
} from '../controllers/productController.js';
import { authenticateToken, requireAdmin } from '../middlewares/auth.js';

const router = express.Router();

// All routes require admin authentication
router.use(authenticateToken);
router.use(requireAdmin);

// Product routes
router.post('/products', productValidation, createProduct);
router.get('/products', getProducts);
router.get('/products/:id', getProductById);
router.put('/products/:id', productValidation, updateProduct);
router.delete('/products/:id', deleteProduct);

// Brand routes
router.post('/brands', brandValidation, createBrand);
router.get('/brands', getBrands);
router.get('/brands/:id', getBrandById);
router.put('/brands/:id', brandValidation, updateBrand);
router.delete('/brands/:id', deleteBrand);

// Category routes
router.post('/categories', categoryValidation, createCategory);
router.get('/categories', getCategories);
router.get('/categories/:id', getCategoryById);
router.put('/categories/:id', categoryValidation, updateCategory);
router.delete('/categories/:id', deleteCategory);

export default router;


