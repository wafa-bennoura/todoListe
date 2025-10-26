const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../db');

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'supersecret-development-only';
const TOKEN_EXPIRY = '15m'; // 15 minutes
const SALT_ROUNDS = 10;

// 🟢 REGISTER
router.post('/register', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password)
      return res.status(400).json({ error: 'Email and password are required' });

    if (password.length < 8)
      return res
        .status(400)
        .json({ error: 'Password must be at least 8 characters long' });

    // Check if email already exists
    db.get('SELECT * FROM users WHERE email = ?', [email], async (err, row) => {
      if (err) return res.status(500).json({ error: 'Database error' });
      if (row)
        return res.status(400).json({ error: 'Email already registered' });

      const hash = await bcrypt.hash(password, SALT_ROUNDS);

      db.run(
        'INSERT INTO users (email, password) VALUES (?, ?)',
        [email, hash],
        function (err) {
          if (err) return res.status(500).json({ error: 'Database error' });

          const user = { id: this.lastID, email };
          const token = jwt.sign(user, JWT_SECRET, { expiresIn: TOKEN_EXPIRY });

          res.status(201).json({
            message: 'User registered successfully',
            user,
            token: token,
          });
        }
      );
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// 🟢 LOGIN
router.post('/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password)
    return res.status(400).json({ error: 'Email and password are required' });

  db.get('SELECT * FROM users WHERE email = ?', [email], async (err, user) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ error: 'Invalid credentials' });

    const token = jwt.sign(
      { id: user.id, email: user.email },
      JWT_SECRET,
      { expiresIn: TOKEN_EXPIRY }
    );

    res.json({ 
      message: 'Login successful',
      user: { id: user.id, email: user.email },
      token: token 
    });
  });
});

module.exports = router;
