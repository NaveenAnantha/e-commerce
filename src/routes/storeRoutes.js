import express from 'express';
import {
  createStore,
  getStores,
  getStoreById,
  getNearbyStores,
  updateStore,
  deleteStore,
  addProductToStore,
  removeProductFromStore,
  updateProductStock,
  storeValidation
} from '../controllers/storeController.js';
import { authenticateToken, requireAdmin } from '../middlewares/auth.js';

const router = express.Router();

// All routes require admin authentication
router.use(authenticateToken);
router.use(requireAdmin);

// Store CRUD routes
router.post('/', storeValidation, createStore);
router.get('/', getStores);
router.get('/nearby', getNearbyStores);
router.get('/:id', getStoreById);
router.put('/:id', storeValidation, updateStore);
router.delete('/:id', deleteStore);

// Store product management routes
router.post('/:storeId/products/:productId', addProductToStore);
router.delete('/:storeId/products/:productId', removeProductFromStore);
router.put('/:storeId/products/:productId/stock', updateProductStock);

export default router;


