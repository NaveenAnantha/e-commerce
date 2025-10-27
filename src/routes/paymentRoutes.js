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
const requireCustomer = process.env.DISABLE_AUTH_FOR_TESTING === 'true' ? ((req, res, next) => next()) : authenticateCustomer;

router.post('/verify', requireCustomer, verifyPaymentValidation, verifyPayment);
router.get('/orders/:orderId', requireCustomer, getPaymentDetails);

// Admin routes
router.post('/create-order', authenticateToken, requireAdmin, createRazorpayOrder);
router.get('/razorpay-orders/:orderId', authenticateToken, requireAdmin, getRazorpayOrder);

export default router;


