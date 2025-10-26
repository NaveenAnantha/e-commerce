import db from '../config/db.js';

export class Notification {
  static async create(notificationData) {
    const { customer_id, admin_id, title, message, type = 'general' } = notificationData;
    
    const [result] = await db.execute(
      'INSERT INTO notifications (customer_id, admin_id, title, message, type) VALUES (?, ?, ?, ?, ?)',
      [customer_id, admin_id, title, message, type]
    );
    
    return result.insertId;
  }

  static async getByCustomerId(customerId, page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    
    const [notifications] = await db.execute(
      'SELECT * FROM notifications WHERE customer_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?',
      [customerId, limit, offset]
    );
    
    const [countResult] = await db.execute(
      'SELECT COUNT(*) as total FROM notifications WHERE customer_id = ?',
      [customerId]
    );
    const total = countResult[0].total;
    
    return { notifications, total };
  }

  static async getByAdminId(adminId, page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    
    const [notifications] = await db.execute(
      'SELECT * FROM notifications WHERE admin_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?',
      [adminId, limit, offset]
    );
    
    const [countResult] = await db.execute(
      'SELECT COUNT(*) as total FROM notifications WHERE admin_id = ?',
      [adminId]
    );
    const total = countResult[0].total;
    
    return { notifications, total };
  }

  static async markAsRead(id, userId, userType = 'customer') {
    const whereClause = userType === 'customer' ? 'customer_id = ?' : 'admin_id = ?';
    
    const [result] = await db.execute(
      `UPDATE notifications SET is_read = TRUE WHERE id = ? AND ${whereClause}`,
      [id, userId]
    );
    
    return result.affectedRows > 0;
  }

  static async markAllAsRead(userId, userType = 'customer') {
    const whereClause = userType === 'customer' ? 'customer_id = ?' : 'admin_id = ?';
    
    const [result] = await db.execute(
      `UPDATE notifications SET is_read = TRUE WHERE ${whereClause} AND is_read = FALSE`,
      [userId]
    );
    
    return result.affectedRows > 0;
  }

  static async getUnreadCount(userId, userType = 'customer') {
    const whereClause = userType === 'customer' ? 'customer_id = ?' : 'admin_id = ?';
    
    const [result] = await db.execute(
      `SELECT COUNT(*) as count FROM notifications WHERE ${whereClause} AND is_read = FALSE`,
      [userId]
    );
    
    return result[0].count;
  }
}

