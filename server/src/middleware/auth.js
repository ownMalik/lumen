import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';

function getSecret() {
  return process.env.JWT_SECRET || 'lumen-dev-secret-change-in-production';
}

export function signToken(user) {
  return jwt.sign({ sub: user._id.toString() }, getSecret(), { expiresIn: '14d' });
}

export async function optionalAuth(req, _res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (token) {
      const payload = jwt.verify(token, getSecret());
      req.user = await User.findById(payload.sub).select('-passwordHash');
    }
  } catch {
    // Invalid or expired token -> treat as anonymous
    req.user = null;
  }
  next();
}

export function requireAuth(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: 'Sign in to continue.', code: 'AUTH_REQUIRED' });
  }
  next();
}
