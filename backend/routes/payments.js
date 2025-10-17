const express = require('express');
const router = express.Router();
const pool = require('../db');

// Get payments
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT p.*, c.name AS customer_name FROM payments p JOIN customers c ON c.id = p.customer_id ORDER BY payment_date DESC');
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Add payment
router.post('/', async (req, res) => {
  try {
    const { customer_id, amount, payment_method, reference } = req.body;
    const payment_date = new Date().toISOString().slice(0,10);
    const [r] = await pool.query(
      `INSERT INTO payments (customer_id, amount, payment_date, payment_method, reference)
       VALUES (?, ?, ?, ?, ?)`,
      [customer_id, amount, payment_date, payment_method || 'cash', reference || null]
    );

    // optionally mark is_paid flag
    await pool.query('UPDATE customers SET is_paid = 1 WHERE id = ?', [customer_id]);

    res.json({ id: r.insertId, message: 'Payment recorded' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
