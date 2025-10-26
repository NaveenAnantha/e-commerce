import db from '../config/db.js';

export class Store {
  static async create(storeData) {
    const { name, code, contact, latitude, longitude, address } = storeData;
    
    const [result] = await db.execute(
      'INSERT INTO stores (name, code, contact, latitude, longitude, address) VALUES (?, ?, ?, ?, ?, ?)',
      [name, code, contact, latitude, longitude, address]
    );
    
    return result.insertId;
  }

  static async findById(id) {
    const [stores] = await db.execute(
      'SELECT * FROM stores WHERE id = ?',
      [id]
    );
    return stores[0];
  }

  static async findByCode(code) {
    const [stores] = await db.execute(
      'SELECT * FROM stores WHERE code = ?',
      [code]
    );
    return stores[0];
  }

  static async getAll(page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    
    const [stores] = await db.execute(
      'SELECT * FROM stores ORDER BY created_at DESC LIMIT ? OFFSET ?',
      [limit, offset]
    );
    
    const [countResult] = await db.execute('SELECT COUNT(*) as total FROM stores');
    const total = countResult[0].total;
    
    return { stores, total };
  }

  static async getNearby(latitude, longitude, radius = 5) {
    // Haversine formula to find nearby stores within radius (in km)
    const query = `
      SELECT *, 
      (6371 * acos(cos(radians(?)) * cos(radians(latitude)) * 
      cos(radians(longitude) - radians(?)) + 
      sin(radians(?)) * sin(radians(latitude)))) AS distance
      FROM stores 
      WHERE latitude IS NOT NULL AND longitude IS NOT NULL
      HAVING distance < ?
      ORDER BY distance
    `;
    
    const [stores] = await db.execute(query, [latitude, longitude, latitude, radius]);
    return stores;
  }

  static async update(id, updateData) {
    const fields = [];
    const values = [];
    
    Object.keys(updateData).forEach(key => {
      if (updateData[key] !== undefined) {
        fields.push(`${key} = ?`);
        values.push(updateData[key]);
      }
    });
    
    if (fields.length === 0) return false;
    
    values.push(id);
    
    const [result] = await db.execute(
      `UPDATE stores SET ${fields.join(', ')} WHERE id = ?`,
      values
    );
    
    return result.affectedRows > 0;
  }

  static async delete(id) {
    const [result] = await db.execute('DELETE FROM stores WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }

  static async exists(id) {
    const [stores] = await db.execute('SELECT id FROM stores WHERE id = ?', [id]);
    return stores.length > 0;
  }

  static async addProduct(storeId, productId, stockQuantity = 0) {
    const [result] = await db.execute(
      'INSERT INTO product_stores (store_id, product_id, stock_quantity) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE stock_quantity = ?',
      [storeId, productId, stockQuantity, stockQuantity]
    );
    return result.affectedRows > 0;
  }

  static async removeProduct(storeId, productId) {
    const [result] = await db.execute(
      'DELETE FROM product_stores WHERE store_id = ? AND product_id = ?',
      [storeId, productId]
    );
    return result.affectedRows > 0;
  }

  static async getProducts(storeId) {
    const [products] = await db.execute(`
      SELECT p.*, ps.stock_quantity, b.name as brand_name
      FROM products p
      JOIN product_stores ps ON p.id = ps.product_id
      LEFT JOIN brands b ON p.brand_id = b.id
      WHERE ps.store_id = ?
      ORDER BY p.name
    `, [storeId]);
    
    return products;
  }
}


