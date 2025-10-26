import express from 'express';
import {
  verifyPayment,
  webhookHandler,
  getPaymentDetails,
  createRazorpayOrder,
  getRazorpayOrder,
  verifyPaymentValidation
} from '../controllers/paymentController.js';
import { authenticateCustomer, authenticateToken, requireAdmin } from '../middlewares/auth.js';

const router = express.Router();

// Public webhook route (no authentication required)
router.post('/webhook', webhookHandler);

// Customer routes
router.post('/verify', authenticateCustomer, verifyPaymentValidation, verifyPayment);
router.get('/orders/:orderId', authenticateCustomer, getPaymentDetails);

// Admin routes
router.post('/create-order', authenticateToken, requireAdmin, createRazorpayOrder);
router.get('/razorpay-orders/:orderId', authenticateToken, requireAdmin, getRazorpayOrder);

export default router;


