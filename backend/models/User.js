const pool = require('../config/database');

class User {
  static async create(userData) {
    const { openId, nickname, avatar, role = 'member' } = userData;
    const [result] = await pool.execute(
      'INSERT INTO users (open_id, nickname, avatar, role) VALUES (?, ?, ?, ?)',
      [openId, nickname, avatar, role]
    );
    return result.insertId;
  }

  static async findByOpenId(openId) {
    const [rows] = await pool.execute('SELECT * FROM users WHERE open_id = ?', [openId]);
    return rows[0];
  }

  static async findById(id) {
    const [rows] = await pool.execute('SELECT * FROM users WHERE id = ?', [id]);
    return rows[0];
  }

  static async findAll() {
    const [rows] = await pool.execute('SELECT * FROM users ORDER BY created_at DESC');
    return rows;
  }

  static async update(id, userData) {
    const { nickname, avatar, role } = userData;
    await pool.execute(
      'UPDATE users SET nickname = ?, avatar = ?, role = ? WHERE id = ?',
      [nickname, avatar, role, id]
    );
  }

  static async delete(id) {
    await pool.execute('DELETE FROM users WHERE id = ?', [id]);
  }
}

module.exports = User;
