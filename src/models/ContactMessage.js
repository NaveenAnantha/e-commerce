import db from '../config/db.js';

export class ContactMessage {
  static async create(messageData) {
    const { name, email, message } = messageData;
    
    const [result] = await db.execute(
      'INSERT INTO contact_messages (name, email, message) VALUES (?, ?, ?)',
      [name, email, message]
    );
    
    return result.insertId;
  }

  static async getAll(page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    
    const [messages] = await db.execute(
      'SELECT * FROM contact_messages ORDER BY created_at DESC LIMIT ? OFFSET ?',
      [limit, offset]
    );
    
    const [countResult] = await db.execute('SELECT COUNT(*) as total FROM contact_messages');
    const total = countResult[0].total;
    
    return { messages, total };
  }

  static async markAsRead(id) {
    const [result] = await db.execute(
      'UPDATE contact_messages SET is_read = TRUE WHERE id = ?',
      [id]
    );
    
    return result.affectedRows > 0;
  }

  static async getUnreadCount() {
    const [result] = await db.execute(
      'SELECT COUNT(*) as count FROM contact_messages WHERE is_read = FALSE'
    );
    
    return result[0].count;
  }
}


