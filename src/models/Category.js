import db from '../config/db.js';

export class Category {
  static async create(categoryData) {
    const { name } = categoryData;
    
    const [result] = await db.execute(
      'INSERT INTO categories (name) VALUES (?)',
      [name]
    );
    
    return result.insertId;
  }

  static async findById(id) {
    const [categories] = await db.execute(
      'SELECT * FROM categories WHERE id = ?',
      [id]
    );
    return categories[0];
  }

  static async getAll(page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    
    const [categories] = await db.execute(
      'SELECT * FROM categories ORDER BY created_at DESC LIMIT ? OFFSET ?',
      [limit, offset]
    );
    
    const [countResult] = await db.execute('SELECT COUNT(*) as total FROM categories');
    const total = countResult[0].total;
    
    return { categories, total };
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
      `UPDATE categories SET ${fields.join(', ')} WHERE id = ?`,
      values
    );
    
    return result.affectedRows > 0;
  }

  static async delete(id) {
    const [result] = await db.execute('DELETE FROM categories WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }

  static async exists(id) {
    const [categories] = await db.execute('SELECT id FROM categories WHERE id = ?', [id]);
    return categories.length > 0;
  }
}


