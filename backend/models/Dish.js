const pool = require('../config/database');

class Dish {
  static async create(dishData) {
    const { name, description, price, image, category, status = 'available' } = dishData;
    const [result] = await pool.execute(
      'INSERT INTO dishes (name, description, price, image, category, status) VALUES (?, ?, ?, ?, ?, ?)',
      [name, description, price, image, category, status]
    );
    return result.insertId;
  }

  static async findAll() {
    const [rows] = await pool.execute('SELECT * FROM dishes ORDER BY created_at DESC');
    return rows;
  }

  static async findById(id) {
    const [rows] = await pool.execute('SELECT * FROM dishes WHERE id = ?', [id]);
    return rows[0];
  }

  static async update(id, dishData) {
    const { name, description, price, image, category, status } = dishData;
    await pool.execute(
      'UPDATE dishes SET name = ?, description = ?, price = ?, image = ?, category = ?, status = ? WHERE id = ?',
      [name, description, price, image, category, status, id]
    );
  }

  static async delete(id) {
    await pool.execute('DELETE FROM dishes WHERE id = ?', [id]);
  }

  static async findByStatus(status) {
    const [rows] = await pool.execute(
      'SELECT * FROM dishes WHERE status = ? ORDER BY created_at DESC',
      [status]
    );
    return rows;
  }
}

module.exports = Dish;
