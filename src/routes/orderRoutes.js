import express from 'express';
import {
  createOrder,
  getCustomerOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
  cancelOrder,
  getOrderStats,
  createOrderValidation
} from '../controllers/orderController.js';
import { authenticateCustomer, authenticateToken, requireAdmin } from '../middlewares/auth.js';

const router = express.Router();

// Customer routes
router.use(authenticateCustomer);
router.post('/', createOrderValidation, createOrder);
router.get('/my-orders', getCustomerOrders);
router.get('/:id', getOrderById);
router.put('/:id/cancel', cancelOrder);

// Admin routes
router.get('/', authenticateToken, requireAdmin, getAllOrders);
router.put('/:id/status', authenticateToken, requireAdmin, updateOrderStatus);
router.get('/stats/overview', authenticateToken, requireAdmin, getOrderStats);

export default router;


