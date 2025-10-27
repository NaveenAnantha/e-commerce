import { Notification } from '../models/Notification.js';
import { ContactMessage } from '../models/ContactMessage.js';
import { success, error, validationError, paginatedResponse } from '../utils/response.js';
import { body, validationResult } from 'express-validator';
import nodemailer from 'nodemailer';

// Email configuration
const createEmailTransporter = () => {
  // Prefer EMAIL_* env vars, fall back to SMTP_* for compatibility
  const host = process.env.EMAIL_HOST || process.env.SMTP_HOST;
  const port = Number(process.env.EMAIL_PORT || process.env.SMTP_PORT) || 587;
  const secure = (process.env.EMAIL_SECURE === 'true' || process.env.EMAIL_SECURE === '1') || (process.env.SMTP_SECURE === 'true' || process.env.SMTP_SECURE === '1');
  const user = process.env.EMAIL_USER || process.env.SMTP_USER;
  const pass = process.env.EMAIL_PASS || process.env.SMTP_PASS;

  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: {
      user,
      pass
    }
  });
};

// Validation rules
export const contactValidation = [
  body('name').trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('message').trim().isLength({ min: 10 }).withMessage('Message must be at least 10 characters')
];

// Notification Controllers
export const getNotifications = async (req, res) => {
  try {
    const userId = req.customer ? req.customer.id : req.user.id;
    const userType = req.customer ? 'customer' : 'admin';
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    const { notifications, total } = userType === 'customer' 
      ? await Notification.getByCustomerId(userId, page, limit)
      : await Notification.getByAdminId(userId, page, limit);

    return paginatedResponse(res, notifications, {
      page,
      limit,
      total
    }, 'Notifications retrieved successfully');
  } catch (err) {
    console.error('Get notifications error:', err);
    return error(res, 'Failed to retrieve notifications', 500);
  }
};

export const markNotificationAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.customer ? req.customer.id : req.user.id;
    const userType = req.customer ? 'customer' : 'admin';

    const marked = await Notification.markAsRead(id, userId, userType);
    if (!marked) {
      return error(res, 'Notification not found', 404);
    }

    return success(res, null, 'Notification marked as read');
  } catch (err) {
    console.error('Mark notification as read error:', err);
    return error(res, 'Failed to mark notification as read', 500);
  }
};

export const markAllNotificationsAsRead = async (req, res) => {
  try {
    const userId = req.customer ? req.customer.id : req.user.id;
    const userType = req.customer ? 'customer' : 'admin';

    const marked = await Notification.markAllAsRead(userId, userType);
    
    return success(res, { markedCount: marked }, 'All notifications marked as read');
  } catch (err) {
    console.error('Mark all notifications as read error:', err);
    return error(res, 'Failed to mark all notifications as read', 500);
  }
};

export const getUnreadNotificationCount = async (req, res) => {
  try {
    const userId = req.customer ? req.customer.id : req.user.id;
    const userType = req.customer ? 'customer' : 'admin';

    const count = await Notification.getUnreadCount(userId, userType);

    return success(res, { unreadCount: count }, 'Unread notification count retrieved');
  } catch (err) {
    console.error('Get unread notification count error:', err);
    return error(res, 'Failed to get unread notification count', 500);
  }
};

// Contact Form Controllers
export const submitContactForm = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return validationError(res, errors.array());
    }

    const { name, email, message } = req.body;

    // Save contact message to database
    const messageId = await ContactMessage.create({ name, email, message });

    // Send email to admin
    try {
      const transporter = createEmailTransporter();

      const adminMailOptions = {
        from: process.env.FROM_EMAIL || process.env.EMAIL_FROM || process.env.SMTP_USER,
        to: process.env.ADMIN_EMAIL || process.env.EMAIL_USER || process.env.SMTP_USER,
        subject: `New Contact Form Submission - ${name}`,
        html: `
          <h2>New Contact Form Submission</h2>
          <p><strong>Name:</strong> ${name}</p>
          <p><strong>Email:</strong> ${email}</p>
          <p><strong>Message:</strong></p>
          <p>${message.replace(/\n/g, '<br>')}</p>
          <hr>
          <p><em>This message was submitted through the contact form on your website.</em></p>
        `
      };

      // Send notification to admin (best-effort)
      try {
        await transporter.sendMail(adminMailOptions);
        console.log('Contact form email sent to admin successfully');
      } catch (adminErr) {
        console.error('Failed to send contact form email to admin:', adminErr);
      }

      // Send acknowledgement email to the user who submitted the form
      const userMailOptions = {
        from: process.env.FROM_EMAIL || process.env.EMAIL_FROM || process.env.SMTP_USER,
        to: email,
        subject: 'We received your message',
        html: `
          <p>Hi ${name || 'there'},</p>
          <p>Thanks for contacting us. We have received your message and will get back to you shortly.</p>
          <hr>
          <p><strong>Your message:</strong></p>
          <p>${message.replace(/\n/g, '<br>')}</p>
          <p>If you need an immediate response, please reply to this email.</p>
          <p>Regards,<br/>Support Team</p>
        `
      };

      try {
        await transporter.sendMail(userMailOptions);
        console.log('Acknowledgement email sent to user successfully');
      } catch (userErr) {
        console.error('Failed to send acknowledgement email to user:', userErr);
      }
    } catch (emailError) {
      console.error('Failed to prepare/send contact emails:', emailError);
      // don't fail the request for mail problems
    }

    return success(res, { messageId }, 'Contact form submitted successfully', 201);
  } catch (err) {
    console.error('Submit contact form error:', err);
    return error(res, 'Failed to submit contact form', 500);
  }
};

export const getContactMessages = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    const { messages, total } = await ContactMessage.getAll(page, limit);

    return paginatedResponse(res, messages, {
      page,
      limit,
      total
    }, 'Contact messages retrieved successfully');
  } catch (err) {
    console.error('Get contact messages error:', err);
    return error(res, 'Failed to retrieve contact messages', 500);
  }
};

export const markContactMessageAsRead = async (req, res) => {
  try {
    const { id } = req.params;

    const marked = await ContactMessage.markAsRead(id);
    if (!marked) {
      return error(res, 'Contact message not found', 404);
    }

    return success(res, null, 'Contact message marked as read');
  } catch (err) {
    console.error('Mark contact message as read error:', err);
    return error(res, 'Failed to mark contact message as read', 500);
  }
};

export const getUnreadContactMessageCount = async (req, res) => {
  try {
    const count = await ContactMessage.getUnreadCount();

    return success(res, { unreadCount: count }, 'Unread contact message count retrieved');
  } catch (err) {
    console.error('Get unread contact message count error:', err);
    return error(res, 'Failed to get unread contact message count', 500);
  }
};

// Email notification functions
export const sendOrderConfirmationEmail = async (customerEmail, order) => {
  try {
    const transporter = createEmailTransporter();
    
    const mailOptions = {
      from: process.env.FROM_EMAIL || process.env.EMAIL_FROM || process.env.SMTP_USER,
      to: customerEmail,
      subject: `Order Confirmation - Order #${order.id}`,
      html: `
        <h2>Order Confirmation</h2>
        <p>Dear ${order.customer_name},</p>
        <p>Thank you for your order! Your order has been confirmed.</p>
        
        <h3>Order Details:</h3>
        <p><strong>Order ID:</strong> #${order.id}</p>
        <p><strong>Total Amount:</strong> ₹${order.total_amount}</p>
        <p><strong>Status:</strong> ${order.status}</p>
        <p><strong>Order Date:</strong> ${new Date(order.created_at).toLocaleDateString()}</p>
        
        <h3>Order Items:</h3>
        <ul>
          ${order.items.map(item => `
            <li>${item.product_name} (${item.sku}) - Qty: ${item.quantity} - ₹${item.price_snapshot}</li>
          `).join('')}
        </ul>
        
        <p>We will notify you when your order is shipped.</p>
        <p>Thank you for shopping with us!</p>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log('Order confirmation email sent successfully');
  } catch (err) {
    console.error('Failed to send order confirmation email:', err);
  }
};

export const sendPaymentConfirmationEmail = async (customerEmail, order) => {
  try {
    const transporter = createEmailTransporter();
    
    const mailOptions = {
      from: process.env.FROM_EMAIL || process.env.EMAIL_FROM || process.env.SMTP_USER,
      to: customerEmail,
      subject: `Payment Confirmation - Order #${order.id}`,
      html: `
        <h2>Payment Confirmation</h2>
        <p>Dear ${order.customer_name},</p>
        <p>Your payment has been processed successfully!</p>
        
        <h3>Payment Details:</h3>
        <p><strong>Order ID:</strong> #${order.id}</p>
        <p><strong>Amount Paid:</strong> ₹${order.total_amount}</p>
        <p><strong>Payment ID:</strong> ${order.razorpay_payment_id}</p>
        <p><strong>Payment Date:</strong> ${new Date().toLocaleDateString()}</p>
        
        <p>Your order is now being processed and will be shipped soon.</p>
        <p>Thank you for your payment!</p>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log('Payment confirmation email sent successfully');
  } catch (err) {
    console.error('Failed to send payment confirmation email:', err);
  }
};


