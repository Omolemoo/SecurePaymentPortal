const jwt = require('jsonwebtoken');

const secret = process.env.JWT_SECRET; // Load from .env

module.exports = {
  // Verify JWT token
  verifyToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) return res.status(401).json({ error: 'Missing token' });

    jwt.verify(token, secret, (err, user) => {
      if (err) return res.status(403).json({ error: 'Invalid token' });
      req.user = user;
      next();
    });
  },

  // Admin-only guard
  requireAdmin(req, res, next) {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin endpoint only' });
    }
    next();
  }
};
