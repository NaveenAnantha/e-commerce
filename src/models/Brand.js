import db from '../config/db.js';

export class Brand {
  static async create(brandData) {
    const { name, created_by } = brandData;
    
    const [result] = await db.execute(
      'INSERT INTO brands (name, created_by) VALUES (?, ?)',
      [name, created_by]
    );
    
    return result.insertId;
  }

  static async findById(id) {
    const [brands] = await db.execute(
      'SELECT b.*, u.name as created_by_name FROM brands b LEFT JOIN users u ON b.created_by = u.id WHERE b.id = ?',
      [id]
    );
    return brands[0];
  }

  static async getAll(page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    
    const [brands] = await db.execute(
      'SELECT b.*, u.name as created_by_name FROM brands b LEFT JOIN users u ON b.created_by = u.id ORDER BY b.created_at DESC LIMIT ? OFFSET ?',
      [limit, offset]
    );
    
    const [countResult] = await db.execute('SELECT COUNT(*) as total FROM brands');
    const total = countResult[0].total;
    
    return { brands, total };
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
      `UPDATE brands SET ${fields.join(', ')} WHERE id = ?`,
      values
    );
    
    return result.affectedRows > 0;
  }

  static async delete(id) {
    const [result] = await db.execute('DELETE FROM brands WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }

  static async exists(id) {
    const [brands] = await db.execute('SELECT id FROM brands WHERE id = ?', [id]);
    return brands.length > 0;
  }
}

