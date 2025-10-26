import db from '../config/db.js';

export class Product {
  static async create(productData) {
    const { name, sku, description, price, brand_id, status = 'active', image_url } = productData;
    
    const [result] = await db.execute(
      'INSERT INTO products (name, sku, description, price, brand_id, status, image_url) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [name, sku, description, price, brand_id, status, image_url]
    );
    
    return result.insertId;
  }

  static async findById(id) {
    const [products] = await db.execute(`
      SELECT p.*, b.name as brand_name
      FROM products p
      LEFT JOIN brands b ON p.brand_id = b.id
      WHERE p.id = ?
    `, [id]);
    
    if (products.length === 0) return null;
    
    const product = products[0];
    
    // Get categories
    const [categories] = await db.execute(`
      SELECT c.id, c.name
      FROM categories c
      JOIN product_categories pc ON c.id = pc.category_id
      WHERE pc.product_id = ?
    `, [id]);
    
    product.categories = categories;
    
    // Get stores
    const [stores] = await db.execute(`
      SELECT s.id, s.name, s.code, ps.stock_quantity
      FROM stores s
      JOIN product_stores ps ON s.id = ps.store_id
      WHERE ps.product_id = ?
    `, [id]);
    
    product.stores = stores;
    
    return product;
  }

  static async findBySku(sku) {
    const [products] = await db.execute(
      'SELECT * FROM products WHERE sku = ?',
      [sku]
    );
    return products[0];
  }

  static async getAll(filters = {}, page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    let whereClause = 'WHERE 1=1';
    const queryParams = [];
    
    // Apply filters
    if (filters.search) {
      whereClause += ' AND (p.name LIKE ? OR p.description LIKE ?)';
      queryParams.push(`%${filters.search}%`, `%${filters.search}%`);
    }
    
    if (filters.category) {
      whereClause += ' AND EXISTS (SELECT 1 FROM product_categories pc WHERE pc.product_id = p.id AND pc.category_id = ?)';
      queryParams.push(filters.category);
    }
    
    if (filters.brand) {
      whereClause += ' AND p.brand_id = ?';
      queryParams.push(filters.brand);
    }
    
    if (filters.status) {
      whereClause += ' AND p.status = ?';
      queryParams.push(filters.status);
    }
    
    if (filters.minPrice) {
      whereClause += ' AND p.price >= ?';
      queryParams.push(filters.minPrice);
    }
    
    if (filters.maxPrice) {
      whereClause += ' AND p.price <= ?';
      queryParams.push(filters.maxPrice);
    }
    
    const query = `
      SELECT p.*, b.name as brand_name
      FROM products p
      LEFT JOIN brands b ON p.brand_id = b.id
      ${whereClause}
      ORDER BY p.created_at DESC
      LIMIT ? OFFSET ?
    `;
    
    queryParams.push(limit, offset);
    
    const [products] = await db.execute(query, queryParams);
    
    // Get count for pagination
    const countQuery = `
      SELECT COUNT(*) as total
      FROM products p
      ${whereClause}
    `;
    
    const [countResult] = await db.execute(countQuery, queryParams.slice(0, -2));
    const total = countResult[0].total;
    
    return { products, total };
  }

  static async addCategory(productId, categoryId) {
    const [result] = await db.execute(
      'INSERT INTO product_categories (product_id, category_id) VALUES (?, ?)',
      [productId, categoryId]
    );
    return result.affectedRows > 0;
  }

  static async removeCategory(productId, categoryId) {
    const [result] = await db.execute(
      'DELETE FROM product_categories WHERE product_id = ? AND category_id = ?',
      [productId, categoryId]
    );
    return result.affectedRows > 0;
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
      `UPDATE products SET ${fields.join(', ')} WHERE id = ?`,
      values
    );
    
    return result.affectedRows > 0;
  }

  static async delete(id) {
    const [result] = await db.execute('DELETE FROM products WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }

  static async exists(id) {
    const [products] = await db.execute('SELECT id FROM products WHERE id = ?', [id]);
    return products.length > 0;
  }

  static async getPublicProducts(filters = {}, page = 1, limit = 10) {
    const result = await this.getAll({ ...filters, status: 'active' }, page, limit);
    
    // Add categories to each product
    for (let product of result.products) {
      const [categories] = await db.execute(`
        SELECT c.id, c.name
        FROM categories c
        JOIN product_categories pc ON c.id = pc.category_id
        WHERE pc.product_id = ?
      `, [product.id]);
      
      product.categories = categories;
    }
    
    return result;
  }
}


