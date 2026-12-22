import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { db } from '../db/store.js';

export function signToken(user) {
  return jwt.sign(
    {
      sub: String(user._id),
      email: user.email,
      role: user.role,
      name: user.name,
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

export async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'Authentication required. Please sign in.' });
    }
    const token = authHeader.slice(7);
    const decoded = jwt.verify(token, env.jwtSecret);
    const user = await db.users.findById(decoded.sub);
    if (!user || user.active === false) {
      return res.status(401).json({ success: false, message: 'Invalid or inactive user session.' });
    }
    req.user = {
      id: String(user._id),
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone || '',
      preferredLanguage: user.preferredLanguage || 'en',
      accessibilityNeeded: Boolean(user.accessibilityNeeded),
    };
    return next();
  } catch {
    return res.status(401).json({ success: false, message: 'Session expired or invalid token.' });
  }
}

export async function optionalAuth(req, _res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) return next();
    const token = authHeader.slice(7);
    const decoded = jwt.verify(token, env.jwtSecret);
    const user = await db.users.findById(decoded.sub);
    if (user && user.active !== false) {
      req.user = {
        id: String(user._id),
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone || '',
        preferredLanguage: user.preferredLanguage || 'en',
        accessibilityNeeded: Boolean(user.accessibilityNeeded),
      };
    }
  } catch {
    // Ignore invalid optional tokens
  }
  return next();
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication required.' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Administrator privileges are required for this action.',
      });
    }
    return next();
  };
}
