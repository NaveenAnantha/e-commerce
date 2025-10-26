import express from 'express';
import {
  addToCart,
  getCart,
  updateCartItem,
  removeFromCart,
  clearCart,
  getCartSummary,
  addToCartValidation,
  updateCartValidation
} from '../controllers/cartController.js';
import { authenticateCustomer } from '../middlewares/auth.js';

const router = express.Router();

// All routes require customer authentication
router.use(authenticateCustomer);

router.post('/add', addToCartValidation, addToCart);
router.get('/', getCart);
router.get('/summary', getCartSummary);
router.put('/items/:id', updateCartValidation, updateCartItem);
router.delete('/items/:id', removeFromCart);
router.delete('/clear', clearCart);

export default router;


