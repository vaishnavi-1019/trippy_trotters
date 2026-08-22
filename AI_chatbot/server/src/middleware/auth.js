import jwt from 'jsonwebtoken';
import { query } from '../db/pool.js';

export async function requireAuth(req, res, next) {
  const token = req.headers.authorization?.replace(/^Bearer\s+/i, '');
  if (!token) return res.status(401).json({ success: false, message: 'Authentication required.' });
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const result = await query('SELECT id, email, name FROM users WHERE id = $1', [payload.sub]);
    if (!result.rows[0]) return res.status(401).json({ success: false, message: 'User not found.' });
    req.user = result.rows[0];
    next();
  } catch {
    return res.status(401).json({ success: false, message: 'Invalid or expired token.' });
  }
}
