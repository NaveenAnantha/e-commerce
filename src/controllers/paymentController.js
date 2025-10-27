import { Order } from '../models/Order.js';
import { Notification } from '../models/Notification.js';
import { success, error, validationError } from '../utils/response.js';
import { body, validationResult } from 'express-validator';
import Razorpay from 'razorpay';
import crypto from 'crypto';

// Initialize Razorpay
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});

// Validation rules
export const verifyPaymentValidation = [
  body('razorpay_order_id').notEmpty().withMessage('Razorpay order ID is required'),
  body('razorpay_payment_id').notEmpty().withMessage('Razorpay payment ID is required'),
  body('razorpay_signature').notEmpty().withMessage('Razorpay signature is required')
];

// Verify payment signature
const verifyPaymentSignature = (razorpay_order_id, razorpay_payment_id, razorpay_signature) => {
  const body = razorpay_order_id + '|' + razorpay_payment_id;
  const expectedSignature = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || '')
    .update(body.toString())
    .digest('hex');

  try {
    const expBuf = Buffer.from(expectedSignature);
    const sigBuf = Buffer.from(razorpay_signature || '');
    if (expBuf.length !== sigBuf.length) return false;
    return crypto.timingSafeEqual(expBuf, sigBuf);
  } catch (e) {
    return false;
  }
};

// Verify payment
export const verifyPayment = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return validationError(res, errors.array());
    }

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    // Verify signature
    const isValidSignature = verifyPaymentSignature(
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature
    );

    if (!isValidSignature) {
      return error(res, 'Invalid payment signature', 400);
    }

    // Find order
    const order = await Order.findByRazorpayOrderId(razorpay_order_id);
    if (!order) {
      return error(res, 'Order not found', 404);
    }

    // Check if payment is already processed
    if (order.status === 'PAID') {
      return error(res, 'Payment already processed', 400);
    }

    // Update order status
    const updated = await Order.updateStatus(order.id, 'PAID', razorpay_payment_id);
    if (!updated) {
      return error(res, 'Failed to update order status', 400);
    }

    // Get updated order
    const updatedOrder = await Order.findById(order.id);

    // Create notification
    await Notification.create({
      customer_id: order.customer_id,
      title: 'Payment Successful',
      message: `Payment for order #${order.id} has been processed successfully. Amount: ₹${order.total_amount}`,
      type: 'payment'
    });

    return success(res, {
      order: updatedOrder,
      payment_id: razorpay_payment_id
    }, 'Payment verified successfully');
  } catch (err) {
    console.error('Verify payment error:', err);
    return error(res, 'Failed to verify payment', 500);
  }
};

// Razorpay webhook handler
export const webhookHandler = async (req, res) => {
  try {
    const signature = req.headers['x-razorpay-signature'];

    // Use webhook secret if provided, otherwise fall back to key secret (not recommended)
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || process.env.RAZORPAY_KEY_SECRET || '';

    // Prefer raw body (set in server middleware). If not available, fall back to stringified body.
    const raw = req.rawBody && req.rawBody.length ? req.rawBody : Buffer.from(JSON.stringify(req.body));

    // Verify webhook signature using webhook secret
    const expectedSignature = crypto
      .createHmac('sha256', webhookSecret)
      .update(raw)
      .digest('hex');

    // Use timingSafeEqual for comparison
    const sigBuf = Buffer.from(signature || '');
    const expBuf = Buffer.from(expectedSignature);
    if (sigBuf.length === 0 || sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      console.error('Invalid webhook signature');
      return res.status(400).json({ error: 'Invalid signature' });
    }

    const event = req.body.event;
    const payment = req.body.payload.payment.entity;

    console.log('Razorpay webhook received:', event);

    switch (event) {
      case 'payment.captured':
        await handlePaymentCaptured(payment);
        break;
      case 'payment.failed':
        await handlePaymentFailed(payment);
        break;
      default:
        console.log('Unhandled webhook event:', event);
    }

    res.status(200).json({ status: 'success' });
  } catch (err) {
    console.error('Webhook handler error:', err);
    res.status(500).json({ error: 'Webhook processing failed' });
  }
};

// Handle payment captured event
const handlePaymentCaptured = async (payment) => {
  try {
    const order = await Order.findByRazorpayOrderId(payment.order_id);
    if (!order) {
      console.error('Order not found for payment:', payment.id);
      return;
    }

    // Update order status if not already updated
    if (order.status !== 'PAID') {
      await Order.updateStatus(order.id, 'PAID', payment.id);

      // Create notification
      await Notification.create({
        customer_id: order.customer_id,
        title: 'Payment Successful',
        message: `Payment for order #${order.id} has been processed successfully. Amount: ₹${order.total_amount}`,
        type: 'payment'
      });
    }
  } catch (err) {
    console.error('Handle payment captured error:', err);
  }
};

// Handle payment failed event
const handlePaymentFailed = async (payment) => {
  try {
    const order = await Order.findByRazorpayOrderId(payment.order_id);
    if (!order) {
      console.error('Order not found for failed payment:', payment.id);
      return;
    }

    // Update order status
    await Order.updateStatus(order.id, 'PAYMENT_PENDING');

    // Create notification
    await Notification.create({
      customer_id: order.customer_id,
      title: 'Payment Failed',
      message: `Payment for order #${order.id} has failed. Please try again.`,
      type: 'payment'
    });
  } catch (err) {
    console.error('Handle payment failed error:', err);
  }
};

// Get payment details
export const getPaymentDetails = async (req, res) => {
  try {
    const { orderId } = req.params;

    const order = await Order.findById(orderId);
    if (!order) {
      return error(res, 'Order not found', 404);
    }

    // Check if customer owns this order (for customers) or if user is admin
    if (req.customer && order.customer_id !== req.customer.id) {
      return error(res, 'Access denied', 403);
    }

    let paymentDetails = null;
    if (order.razorpay_payment_id) {
      try {
        paymentDetails = await razorpay.payments.fetch(order.razorpay_payment_id);
      } catch (err) {
        console.error('Failed to fetch payment details:', err);
      }
    }

    return success(res, {
      order,
      payment_details: paymentDetails
    }, 'Payment details retrieved successfully');
  } catch (err) {
    console.error('Get payment details error:', err);
    return error(res, 'Failed to retrieve payment details', 500);
  }
};

// Create Razorpay order (for testing)
export const createRazorpayOrder = async (req, res) => {
  try {
    const { amount, currency = 'INR', receipt } = req.body;

    if (!amount || amount <= 0) {
      return error(res, 'Valid amount is required', 400);
    }

    const razorpayOrder = await razorpay.orders.create({
      amount: Math.round(amount * 100), // Convert to paise
      currency,
      receipt: receipt || `order_${Date.now()}`
    });

    return success(res, razorpayOrder, 'Razorpay order created successfully');
  } catch (err) {
    console.error('Create Razorpay order error:', err);
    return error(res, 'Failed to create Razorpay order', 500);
  }
};

// Get Razorpay order details
export const getRazorpayOrder = async (req, res) => {
  try {
    const { orderId } = req.params;

    const razorpayOrder = await razorpay.orders.fetch(orderId);

    return success(res, razorpayOrder, 'Razorpay order retrieved successfully');
  } catch (err) {
    console.error('Get Razorpay order error:', err);
    return error(res, 'Failed to retrieve Razorpay order', 500);
  }
};


