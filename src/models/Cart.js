import db from '../config/db.js';

export class Cart {
  static async addItem(customerId, productId, quantity, priceSnapshot) {
    // Check if item already exists in cart
    const [existing] = await db.execute(
      'SELECT id, quantity FROM cart_items WHERE customer_id = ? AND product_id = ?',
      [customerId, productId]
    );
    
    if (existing.length > 0) {
      // Update existing item
      const newQuantity = existing[0].quantity + quantity;
      const [result] = await db.execute(
        'UPDATE cart_items SET quantity = ?, price_snapshot = ? WHERE id = ?',
        [newQuantity, priceSnapshot, existing[0].id]
      );
      return result.affectedRows > 0;
    } else {
      // Add new item
      const [result] = await db.execute(
        'INSERT INTO cart_items (customer_id, product_id, quantity, price_snapshot) VALUES (?, ?, ?, ?)',
        [customerId, productId, quantity, priceSnapshot]
      );
      return result.affectedRows > 0;
    }
  }

  static async getItems(customerId) {
    const [items] = await db.execute(`
      SELECT ci.*, p.name, p.sku, p.image_url, b.name as brand_name
      FROM cart_items ci
      JOIN products p ON ci.product_id = p.id
      LEFT JOIN brands b ON p.brand_id = b.id
      WHERE ci.customer_id = ?
      ORDER BY ci.created_at DESC
    `, [customerId]);
    
    return items;
  }

  static async updateItem(customerId, itemId, quantity) {
    if (quantity <= 0) {
      return await this.removeItem(customerId, itemId);
    }
    
    const [result] = await db.execute(
      'UPDATE cart_items SET quantity = ? WHERE id = ? AND customer_id = ?',
      [quantity, itemId, customerId]
    );
    
    return result.affectedRows > 0;
  }

  static async removeItem(customerId, itemId) {
    const [result] = await db.execute(
      'DELETE FROM cart_items WHERE id = ? AND customer_id = ?',
      [itemId, customerId]
    );
    
    return result.affectedRows > 0;
  }

  static async clearCart(customerId) {
    const [result] = await db.execute(
      'DELETE FROM cart_items WHERE customer_id = ?',
      [customerId]
    );
    
    return result.affectedRows > 0;
  }

  static async getTotal(customerId) {
    const [result] = await db.execute(
      'SELECT SUM(quantity * price_snapshot) as total FROM cart_items WHERE customer_id = ?',
      [customerId]
    );
    
    return result[0].total || 0;
  }

  static async getItemCount(customerId) {
    const [result] = await db.execute(
      'SELECT SUM(quantity) as count FROM cart_items WHERE customer_id = ?',
      [customerId]
    );
    
    return result[0].count || 0;
  }
}

