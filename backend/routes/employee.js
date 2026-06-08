const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
const { v4: uuidv4 } = require('uuid');
const { isValid } = require('../utils/validators');
const { verifyToken, requireAdmin } = require('../middleware/auth');

const JWT_SECRET = process.env.JWT_SECRET;

function findEmployeeByEmail(email) {
  const stmt = db.prepare('SELECT * FROM employees WHERE email = ?');
  return stmt.get(email);
}

// ---------- GET /employees (List all users - Admin only) ----------
router.get('/employees', verifyToken, requireAdmin, (req, res) => {
  const stmt = db.prepare('SELECT id, email, username, role FROM employees');
  const users = stmt.all();
  res.json(users);
});

// ---------- POST /login (Public) ----------
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (!isValid('email', email)) {
    return res.status(400).json({ error: 'Invalid email format' });
  }

  const emp = findEmployeeByEmail(email);
  if (!emp) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const match = await bcrypt.compare(password, emp.passwordHash);
  if (!match) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const token = jwt.sign(
    { id: emp.id, email: emp.email, role: emp.role },
    JWT_SECRET,
    { expiresIn: '1h' }
  );

  res.json({ token, role: emp.role });
});

// ---------- POST /employees (Create - Admin only) ----------
router.post('/employees', verifyToken, requireAdmin, async (req, res) => {
  const { email, password, username, role = 'employee' } = req.body;

  if (!isValid('email', email)) {
    return res.status(400).json({ error: 'Invalid email' });
  }
  if (!isValid('username', username)) {
    return res.status(400).json({ error: 'Invalid username' });
  }

  const pwPolicy = /^(?=.*[A-Z])(?=.*\d).{8,}$/;
  if (!pwPolicy.test(password)) {
    return res.status(400).json({ error: 'Password too weak' });
  }

  const hash = await bcrypt.hash(password, 12);
  const id = uuidv4();
  const stmt = db.prepare('INSERT INTO employees (id, email, username, role, passwordHash) VALUES (?, ?, ?, ?, ?)');
  
  try {
    stmt.run(id, email, username, role, hash);
  } catch (err) {
    return res.status(400).json({ error: 'Email already exists' });
  }

  res.status(201).json({ id, email, username, role });
});

// ---------- POST /payments ----------
router.post('/payments', verifyToken, async (req, res) => {
  const { recipientIBAN, swift, amount, currency } = req.body;

  if (!isValid('iban', recipientIBAN)) {
    return res.status(400).json({ error: 'Invalid IBAN' });
  }
  if (!isValid('swift', swift)) {
    return res.status(400).json({ error: 'Invalid SWIFT' });
  }
  if (!isValid('currency', currency)) {
    return res.status(400).json({ error: 'Invalid currency' });
  }
  if (typeof amount !== 'number' || amount <= 0) {
    return res.status(400).json({ error: 'Invalid amount' });
  }

  const txId = uuidv4();

  res.json({
    txId,
    status: 'paid',
    recipientIBAN,
    swift,
    amount,
    currency,
    timestamp: new Date().toISOString()
  });
});

module.exports = router;
