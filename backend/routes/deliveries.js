const express = require('express');
const router = express.Router();
const pool = require('../db');

// Get deliveries
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT d.*, c.name AS customer_name FROM deliveries d JOIN customers c ON c.id = d.customer_id ORDER BY delivery_date DESC');
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Add delivery (and update customer totals in transaction)
router.post('/', async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const { customer_id, quantity, liters, amount, notes } = req.body;
    await conn.beginTransaction();

    const delivery_date = new Date().toISOString().slice(0,10);
    const delivery_time = new Date().toTimeString().split(' ')[0];

    const [r] = await conn.query(
      `INSERT INTO deliveries (customer_id, quantity, liters, delivery_date, delivery_time, amount, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [customer_id, quantity, liters, delivery_date, delivery_time, amount, notes || null]
    );

    // update customer totals
    await conn.query('UPDATE customers SET total_bottles = total_bottles + ?, monthly_consumption = monthly_consumption + ? WHERE id = ?', [quantity, quantity, customer_id]);

    await conn.commit();
    res.json({ id: r.insertId, message: 'Delivery recorded' });
  } catch (err) {
    await conn.rollback();
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  } finally {
    conn.release();
  }
});

module.exports = router;
