import express from 'express';
import {
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  getUnreadNotificationCount,
  submitContactForm,
  getContactMessages,
  markContactMessageAsRead,
  getUnreadContactMessageCount,
  contactValidation
} from '../controllers/notificationController.js';
import { authenticateCustomer, authenticateToken, requireAdmin } from '../middlewares/auth.js';

const router = express.Router();

// Public contact form route
router.post('/contact', contactValidation, submitContactForm);

// Customer notification routes
router.get('/notifications', authenticateCustomer, getNotifications);
router.put('/notifications/:id/read', authenticateCustomer, markNotificationAsRead);
router.put('/notifications/read-all', authenticateCustomer, markAllNotificationsAsRead);
router.get('/notifications/unread-count', authenticateCustomer, getUnreadNotificationCount);

// Admin notification routes
router.get('/admin/notifications', authenticateToken, requireAdmin, getNotifications);
router.put('/admin/notifications/:id/read', authenticateToken, requireAdmin, markNotificationAsRead);
router.put('/admin/notifications/read-all', authenticateToken, requireAdmin, markAllNotificationsAsRead);
router.get('/admin/notifications/unread-count', authenticateToken, requireAdmin, getUnreadNotificationCount);

// Admin contact message routes
router.get('/admin/contact-messages', authenticateToken, requireAdmin, getContactMessages);
router.put('/admin/contact-messages/:id/read', authenticateToken, requireAdmin, markContactMessageAsRead);
router.get('/admin/contact-messages/unread-count', authenticateToken, requireAdmin, getUnreadContactMessageCount);

export default router;


