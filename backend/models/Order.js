const pool = require('../config/database');

class Order {
  static async create(orderData) {
    const { userId, notes, totalAmount, status = 'pending', orderDate, mealType } = orderData;
    const [result] = await pool.execute(
      'INSERT INTO orders (user_id, order_date, meal_type, notes, total_amount, status) VALUES (?, ?, ?, ?, ?, ?)',
      [userId, orderDate || null, mealType || 'lunch', notes || null, totalAmount || 0, status]
    );
    return result.insertId;
  }

  static async addOrderItem(orderId, dishId, quantity, price) {
    await pool.execute(
      'INSERT INTO order_items (order_id, dish_id, quantity, price) VALUES (?, ?, ?, ?)',
      [orderId, dishId, quantity, price]
    );
  }

  static async findAll() {
    const [rows] = await pool.execute(`
      SELECT o.*, u.nickname, u.avatar 
      FROM orders o 
      JOIN users u ON o.user_id = u.id 
      ORDER BY o.created_at DESC
    `);
    return rows;
  }

  static async findById(id) {
    const [rows] = await pool.execute(`
      SELECT o.*, u.nickname, u.avatar 
      FROM orders o 
      JOIN users u ON o.user_id = u.id 
      WHERE o.id = ?
    `, [id]);
    return rows[0];
  }

  static async findOrderItems(orderId) {
    const [rows] = await pool.execute(`
      SELECT oi.*, d.name, d.image 
      FROM order_items oi 
      JOIN dishes d ON oi.dish_id = d.id 
      WHERE oi.order_id = ?
    `, [orderId]);
    return rows;
  }

  static async findByUserId(userId) {
    const [rows] = await pool.execute(`
      SELECT o.*, u.nickname, u.avatar 
      FROM orders o 
      JOIN users u ON o.user_id = u.id 
      WHERE o.user_id = ? 
      ORDER BY o.created_at DESC
    `, [userId]);
    return rows;
  }

  static async updateStatus(id, status) {
    await pool.execute(
      'UPDATE orders SET status = ? WHERE id = ?',
      [status, id]
    );
  }
}

module.exports = Order;
