import db from '../config/db.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

export class Customer {
  static async create(customerData) {
    const { name, email, password, latitude, longitude } = customerData;
    const hashedPassword = await bcrypt.hash(password, 12);
    
    const [result] = await db.execute(
      'INSERT INTO customers (name, email, password, latitude, longitude) VALUES (?, ?, ?, ?, ?)',
      [name, email, hashedPassword, latitude, longitude]
    );
    
    return result.insertId;
  }

  static async findByEmail(email) {
    const [customers] = await db.execute(
      'SELECT * FROM customers WHERE email = ?',
      [email]
    );
    return customers[0];
  }

  static async findById(id) {
    const [customers] = await db.execute(
      'SELECT id, name, email, latitude, longitude, created_at FROM customers WHERE id = ?',
      [id]
    );
    return customers[0];
  }

  static async getAll(page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    
    const [customers] = await db.execute(
      'SELECT id, name, email, latitude, longitude, created_at FROM customers ORDER BY created_at DESC LIMIT ? OFFSET ?',
      [limit, offset]
    );
    
    const [countResult] = await db.execute('SELECT COUNT(*) as total FROM customers');
    const total = countResult[0].total;
    
    return { customers, total };
  }

  static async validatePassword(password, hashedPassword) {
    return await bcrypt.compare(password, hashedPassword);
  }

  static generateToken(customerId) {
    return jwt.sign({ customerId }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRE || '7d'
    });
  }

  static async updateLocation(id, latitude, longitude) {
    const [result] = await db.execute(
      'UPDATE customers SET latitude = ?, longitude = ? WHERE id = ?',
      [latitude, longitude, id]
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
      `UPDATE customers SET ${fields.join(', ')} WHERE id = ?`,
      values
    );
    
    return result.affectedRows > 0;
  }

  static async delete(id) {
    const [result] = await db.execute('DELETE FROM customers WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }
}


