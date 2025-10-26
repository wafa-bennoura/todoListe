const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || 'supersecret-development-only';

// Middleware to protect routes (requireAuth)
function requireAuth(req, res, next) {
  if (!JWT_SECRET) {
    return res.status(500).json({ error: 'Server configuration error: missing JWT_SECRET' });
  }

  const header = req.headers['authorization'];
  if (!header) {
    return res.status(401).json({ error: 'Authorization header missing' });
  }

  // Expected format: "Bearer <token>"
  const token = header.split(' ')[1];
  if (!token) {
    return res.status(401).json({ error: 'Token missing in header' });
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }

    // decoded contains user data like { id, email, username, iat, exp }
    req.user = decoded;
    next();
  });
}

module.exports = requireAuth;
