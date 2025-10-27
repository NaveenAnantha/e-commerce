import { Order } from '../models/Order.js';
import { Cart } from '../models/Cart.js';
import { Product } from '../models/Product.js';
import { Notification } from '../models/Notification.js';
import { success, error, validationError, paginatedResponse } from '../utils/response.js';
import { body, validationResult } from 'express-validator';
import Razorpay from 'razorpay';

// Initialize Razorpay
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});

// Validation rules
export const createOrderValidation = [
  body('items').isArray({ min: 1 }).withMessage('At least one item is required'),
  body('items.*.product_id').isInt({ min: 1 }).withMessage('Valid product ID is required'),
  body('items.*.quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1')
];

// Create order from cart
export const createOrder = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return validationError(res, errors.array());
    }

    const customerId = req.customer.id;
    const { items } = req.body;

    // Get cart items
    const cartItems = await Cart.getItems(customerId);
    if (cartItems.length === 0) {
      return error(res, 'Cart is empty', 400);
    }

    // Validate items and calculate total
    let totalAmount = 0;
    const orderItems = [];

    for (const item of items) {
      const cartItem = cartItems.find(ci => ci.product_id === item.product_id);
      if (!cartItem) {
        return error(res, `Product ${item.product_id} not found in cart`, 400);
      }

      if (item.quantity > cartItem.quantity) {
        return error(res, `Insufficient quantity for product ${item.product_id}`, 400);
      }

      // Get current product price
      const product = await Product.findById(item.product_id);
      if (!product || product.status !== 'active') {
        return error(res, `Product ${item.product_id} is not available`, 400);
      }

      const itemTotal = item.quantity * product.price;
      totalAmount += itemTotal;

      orderItems.push({
        product_id: item.product_id,
        quantity: item.quantity,
        price_snapshot: product.price
      });
    }

    // Create Razorpay order
    let razorpayOrder;
    try {
      razorpayOrder = await razorpay.orders.create({
        amount: Math.round(totalAmount * 100), // Convert to paise
        currency: 'INR',
        receipt: `order_${Date.now()}`,
        notes: {
          customer_id: customerId.toString()
        }
      });
    } catch (rpErr) {
      console.error('Razorpay create order error:', rpErr);
      // Surface helpful message for auth failures
      const desc = (rpErr && rpErr.error && rpErr.error.description) ? rpErr.error.description : rpErr.message || 'Razorpay error';
      const statusCode = rpErr.statusCode || 500;
      return error(res, `Failed to create Razorpay order: ${desc}`, statusCode);
    }

    // Create order in database
    const orderId = await Order.create({
      customer_id: customerId,
      total_amount: totalAmount,
      razorpay_order_id: razorpayOrder.id
    });

    // Add order items
    for (const item of orderItems) {
      await Order.addItem(orderId, item.product_id, item.quantity, item.price_snapshot);
    }

    // Remove items from cart
    for (const item of items) {
      await Cart.removeItem(customerId, item.product_id);
    }

    // Create notification
    await Notification.create({
      customer_id: customerId,
      title: 'Order Created',
      message: `Your order #${orderId} has been created successfully. Amount: ₹${totalAmount}`,
      type: 'order'
    });

    const order = await Order.findById(orderId);

    return success(res, {
      order,
      razorpay_order: razorpayOrder
    }, 'Order created successfully', 201);
  } catch (err) {
    console.error('Create order error:', err);
    return error(res, 'Failed to create order', 500);
  }
};

// Get customer orders
export const getCustomerOrders = async (req, res) => {
  try {
    const customerId = req.customer.id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    const { orders, total } = await Order.findByCustomerId(customerId, page, limit);

    return paginatedResponse(res, orders, {
      page,
      limit,
      total
    }, 'Orders retrieved successfully');
  } catch (err) {
    console.error('Get customer orders error:', err);
    return error(res, 'Failed to retrieve orders', 500);
  }
};

// Get order by ID
export const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;
    const order = await Order.findById(id);

    if (!order) {
      return error(res, 'Order not found', 404);
    }

    // Check if customer owns this order (for customers) or if user is admin
    if (req.customer && order.customer_id !== req.customer.id) {
      return error(res, 'Access denied', 403);
    }

    return success(res, order, 'Order retrieved successfully');
  } catch (err) {
    console.error('Get order error:', err);
    return error(res, 'Failed to retrieve order', 500);
  }
};

// Get all orders (admin only)
export const getAllOrders = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    const { orders, total } = await Order.getAll(page, limit);

    return paginatedResponse(res, orders, {
      page,
      limit,
      total
    }, 'Orders retrieved successfully');
  } catch (err) {
    console.error('Get all orders error:', err);
    return error(res, 'Failed to retrieve orders', 500);
  }
};

// Update order status (admin only)
export const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['CREATED', 'PAYMENT_PENDING', 'PAID', 'SHIPPED', 'DELIVERED', 'CANCELLED'];
    if (!validStatuses.includes(status)) {
      return error(res, 'Invalid status', 400);
    }

    if (!(await Order.findById(id))) {
      return error(res, 'Order not found', 404);
    }

    const updated = await Order.updateStatus(id, status);
    if (!updated) {
      return error(res, 'Failed to update order status', 400);
    }

    const order = await Order.findById(id);

    // Create notification for customer
    await Notification.create({
      customer_id: order.customer_id,
      title: 'Order Status Updated',
      message: `Your order #${id} status has been updated to ${status}`,
      type: 'order'
    });

    return success(res, order, 'Order status updated successfully');
  } catch (err) {
    console.error('Update order status error:', err);
    return error(res, 'Failed to update order status', 500);
  }
};

// Cancel order
export const cancelOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const customerId = req.customer.id;

    const order = await Order.findById(id);
    if (!order) {
      return error(res, 'Order not found', 404);
    }

    if (order.customer_id !== customerId) {
      return error(res, 'Access denied', 403);
    }

    if (['SHIPPED', 'DELIVERED', 'CANCELLED'].includes(order.status)) {
      return error(res, 'Order cannot be cancelled', 400);
    }

    const updated = await Order.updateStatus(id, 'CANCELLED');
    if (!updated) {
      return error(res, 'Failed to cancel order', 400);
    }

    const updatedOrder = await Order.findById(id);

    // Create notification
    await Notification.create({
      customer_id: customerId,
      title: 'Order Cancelled',
      message: `Your order #${id} has been cancelled`,
      type: 'order'
    });

    return success(res, updatedOrder, 'Order cancelled successfully');
  } catch (err) {
    console.error('Cancel order error:', err);
    return error(res, 'Failed to cancel order', 500);
  }
};

// Get order statistics (admin only)
export const getOrderStats = async (req, res) => {
  try {
    const stats = await Order.getOrderStats();
    return success(res, stats, 'Order statistics retrieved successfully');
  } catch (err) {
    console.error('Get order stats error:', err);
    return error(res, 'Failed to retrieve order statistics', 500);
  }
};


