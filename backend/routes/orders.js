const express = require('express');
const router = express.Router();
const pool = require('../db');

// Get recent orders
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT o.*, c.name AS customer_name, c.phone 
       FROM orders o JOIN customers c ON c.id = o.customer_id
       ORDER BY o.created_at DESC LIMIT 200`
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create order (customer places order)
router.post('/', async (req, res) => {
  try {
    const { customer_id, quantity } = req.body;
    const order_date = new Date();
    const order_time = order_date.toTimeString().split(' ')[0];
    const [result] = await pool.query(
      `INSERT INTO orders (customer_id, quantity, order_date, order_time, status)
       VALUES (?, ?, ?, ?, 'pending')`,
      [customer_id, quantity, order_date.toISOString().slice(0,10), order_time]
    );
    res.json({ id: result.insertId, message: 'Order created' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Mark order delivered (update)
router.put('/:id/deliver', async (req, res) => {
  try {
    const orderId = req.params.id;
    const deliveredDate = new Date();
    await pool.query('UPDATE orders SET status = ?, delivered_date = ? WHERE id = ?', ['delivered', deliveredDate.toISOString().slice(0,10), orderId]);
    res.json({ message: 'Order marked delivered' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});
// ✅ Update order status
router.put("/:id", async (req, res) => {
  try {
    const { status } = req.body;
    await pool.query(`UPDATE orders SET status = ? WHERE id = ?`, [status, req.params.id]);
    res.json({ message: "Order updated successfully" });
  } catch (err) {
    console.error("Error updating order:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
