import db from '../config/db.js';

export class Order {
  static async create(orderData) {
    const { customer_id, total_amount, razorpay_order_id } = orderData;
    
    const [result] = await db.execute(
      'INSERT INTO orders (customer_id, total_amount, razorpay_order_id) VALUES (?, ?, ?)',
      [customer_id, total_amount, razorpay_order_id]
    );
    
    return result.insertId;
  }

  static async findById(id) {
    const [orders] = await db.execute(`
      SELECT o.*, c.name as customer_name, c.email as customer_email
      FROM orders o
      JOIN customers c ON o.customer_id = c.id
      WHERE o.id = ?
    `, [id]);
    
    if (orders.length === 0) return null;
    
    const order = orders[0];
    
    // Get order items
    const [items] = await db.execute(`
      SELECT oi.*, p.name as product_name, p.sku, p.image_url, b.name as brand_name
      FROM order_items oi
      JOIN products p ON oi.product_id = p.id
      LEFT JOIN brands b ON p.brand_id = b.id
      WHERE oi.order_id = ?
    `, [id]);
    
    order.items = items;
    
    return order;
  }

  static async findByCustomerId(customerId, page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    
    const [orders] = await db.execute(`
      SELECT o.*, c.name as customer_name, c.email as customer_email
      FROM orders o
      JOIN customers c ON o.customer_id = c.id
      WHERE o.customer_id = ?
      ORDER BY o.created_at DESC
      LIMIT ? OFFSET ?
    `, [customerId, limit, offset]);
    
    const [countResult] = await db.execute(
      'SELECT COUNT(*) as total FROM orders WHERE customer_id = ?',
      [customerId]
    );
    const total = countResult[0].total;
    
    return { orders, total };
  }

  static async getAll(page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    
    const [orders] = await db.execute(`
      SELECT o.*, c.name as customer_name, c.email as customer_email
      FROM orders o
      JOIN customers c ON o.customer_id = c.id
      ORDER BY o.created_at DESC
      LIMIT ? OFFSET ?
    `, [limit, offset]);
    
    const [countResult] = await db.execute('SELECT COUNT(*) as total FROM orders');
    const total = countResult[0].total;
    
    return { orders, total };
  }

  static async addItem(orderId, productId, quantity, priceSnapshot) {
    const [result] = await db.execute(
      'INSERT INTO order_items (order_id, product_id, quantity, price_snapshot) VALUES (?, ?, ?, ?)',
      [orderId, productId, quantity, priceSnapshot]
    );
    
    return result.insertId;
  }

  static async updateStatus(id, status, razorpay_payment_id = null) {
    const fields = ['status = ?'];
    const values = [status];
    
    if (razorpay_payment_id) {
      fields.push('razorpay_payment_id = ?');
      values.push(razorpay_payment_id);
    }
    
    values.push(id);
    
    const [result] = await db.execute(
      `UPDATE orders SET ${fields.join(', ')} WHERE id = ?`,
      values
    );
    
    return result.affectedRows > 0;
  }

  static async findByRazorpayOrderId(razorpayOrderId) {
    const [orders] = await db.execute(
      'SELECT * FROM orders WHERE razorpay_order_id = ?',
      [razorpayOrderId]
    );
    return orders[0];
  }

  static async getOrderStats() {
    const [stats] = await db.execute(`
      SELECT 
        COUNT(*) as total_orders,
        SUM(CASE WHEN status = 'PAID' THEN total_amount ELSE 0 END) as total_revenue,
        SUM(CASE WHEN status = 'CREATED' THEN 1 ELSE 0 END) as pending_orders,
        SUM(CASE WHEN status = 'PAID' THEN 1 ELSE 0 END) as paid_orders
      FROM orders
    `);
    
    return stats[0];
  }
}


