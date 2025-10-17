const express = require('express');
const router = express.Router();
const pool = require('../db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const [rows] = await pool.query('SELECT * FROM admins WHERE username = ?', [username]);
    if (rows.length === 0) return res.status(401).json({ message: 'Invalid credentials' });

    const admin = rows[0];
    // NOTE: placeholder hashes in demo SQL - if using placeholder, bypass or set real hashed password
    if (admin.password_hash.startsWith('$2b$') ) {
      const match = await bcrypt.compare(password, admin.password_hash);
      if (!match) return res.status(401).json({ message: 'Invalid credentials' });
    } else {
      // if demo placeholder hash, allow login for 'admin' with password 'admin123' (only for demo)
      if (!(username === 'admin' && password === 'admin123')) {
        return res.status(401).json({ message: 'Invalid credentials (demo)' });
      }
    }

    const token = jwt.sign({ id: admin.id, username: admin.username }, process.env.JWT_SECRET, { expiresIn: '8h' });
    res.json({ token, admin: { id: admin.id, username: admin.username, full_name: admin.full_name } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
