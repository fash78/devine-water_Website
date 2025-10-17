const express = require('express');
const router = express.Router();
const pool = require('../db');
const bcrypt = require('bcrypt');

/* ===========================
   📦 GET all customers
=========================== */
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT id, name, phone, email, address, city, join_date, renewal_date, 
             total_bottles, monthly_consumption, is_paid
      FROM customers
      ORDER BY id DESC
    `);
    res.json(rows);
  } catch (err) {
    console.error('Error fetching customers:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

/* ===========================
   ➕ CREATE new customer
=========================== */
router.post('/', async (req, res) => {
  try {
    const { name, phone, password, email, address, city, join_date, renewal_date } = req.body;

    const password_hash = await bcrypt.hash(password || '123456', 10);

    const [result] = await pool.query(
      `INSERT INTO customers 
        (name, phone, password_hash, email, address, city, join_date, renewal_date)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [name, phone, password_hash, email, address, city, join_date || new Date(), renewal_date || new Date()]
    );

    res.json({ id: result.insertId, message: 'Customer created successfully' });
  } catch (err) {
    console.error('Error creating customer:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

/* ===========================
   🔍 GET single customer by ID
=========================== */
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM customers WHERE id = ?', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Customer not found' });
    }
    res.json(rows[0]);
  } catch (err) {
    console.error('Error fetching single customer:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

/* ===========================
   ❌ DELETE customer by ID
=========================== */
router.delete('/:id', async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM customers WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Customer not found' });
    }
    res.json({ message: 'Customer deleted successfully' });
  } catch (err) {
    console.error('Error deleting customer:', err);
    res.status(500).json({ message: 'Server error' });
  }
});
// 📊 Get total customer count
router.get('/stats/count', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT COUNT(*) AS total_customers FROM customers');
    res.json(rows[0]);
  } catch (err) {
    console.error('Error fetching customer count:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
