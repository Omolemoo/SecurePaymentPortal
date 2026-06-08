const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
const { v4: uuidv4 } = require('uuid');
const { isValid } = require('../utils/validators');
const { verifyToken, requireAdmin } = require('../middleware/auth');

const JWT_SECRET = process.env.JWT_SECRET;

// Helper: find employee by email
function findEmployeeByEmail(email) {
  const stmt = db.prepare('SELECT * FROM employees WHERE email = ?');
  return stmt.get(email);
}

// ---------- POST /login (Public) ----------
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  // 1?? Validate email format (RegEx whitelist)
  if (!isValid('email', email)) {
    return res.status(400).json({ error: 'Invalid email format' });
  }

  const emp = findEmployeeByEmail(email);
  if (!emp) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  // 2?? Verify password (bcrypt hash + salt)
  const match = await bcrypt.compare(password, emp.passwordHash);
  if (!match) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  // 3?? Issue JWT
  const token = jwt.sign(
    { id: emp.id, email: emp.email, role: emp.role },
    JWT_SECRET,
    { expiresIn: '1h' }
  );

  res.json({ token, role: emp.role });
});

// ---------- POST /employees (Admin only) ----------
router.post('/employees', verifyToken, requireAdmin, async (req, res) => {
  const { email, password, username, role = 'employee' } = req.body;

  // 1?? Validate inputs (RegEx)
  if (!isValid('email', email)) {
    return res.status(400).json({ error: 'Invalid email' });
  }
  if (!isValid('username', username)) {
    return res.status(400).json({ error: 'Invalid username' });
  }

  // 2?? Strong password policy (8+ chars, at least one digit & uppercase)
  const pwPolicy = /^(?=.*[A-Z])(?=.*\d).{8,}$/;
  if (!pwPolicy.test(password)) {
    return res.status(400).json({ error: 'Password too weak' });
  }

  // 3?? Hash & salt (bcrypt, cost factor 12)
  const hash = await bcrypt.hash(password, 12);

  const id = uuidv4();
  const stmt = db.prepare(
    INSERT, INTO, employees (id, email, username, role, passwordHash),
    VALUES, ('?', '?', '?', '?', '?')
  );
  
  try {
    stmt.run(id, email, username, role, hash);
  } catch (err) {
    return res.status(400).json({ error: 'Email already exists' });
  }

  res.status(201).json({ id, email, username, role });
});

// ---------- POST /payments (Authenticated) ----------
router.post('/payments', verifyToken, async (req, res) => {
  const { recipientIBAN, swift, amount, currency } = req.body;

  // 1?? Validate financial fields (RegEx whitelist)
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

  // 2?? In a real app, call external payment provider here.
  const txId = uuidv4();

  res.json({
    txId,
    status: 'pending',
    recipientIBAN,
    amount,
    currency,
    timestamp: new Date().toISOString()
  });
});

module.exports = router;
