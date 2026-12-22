import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { db } from '../db/store.js';
import { authenticate, signToken } from '../middleware/auth.js';
import { sanitizeUser } from '../middleware/errorHandler.js';

const router = Router();

router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password, phone = '', preferredLanguage = 'en', accessibilityNeeded = false } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Full name is required.' });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ success: false, message: 'Please enter a valid email address.' });
    }
    if (!password || String(password).length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await db.users.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(String(password), 10);
    const created = await db.users.create({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
      phone: String(phone).trim(),
      role: 'passenger', // Never allow public self-registration as admin
      preferredLanguage: ['en', 'hi', 'mr'].includes(preferredLanguage) ? preferredLanguage : 'en',
      accessibilityNeeded: Boolean(accessibilityNeeded),
      active: true,
    });

    const token = signToken(created);
    return res.status(201).json({
      success: true,
      token,
      user: sanitizeUser(created),
    });
  } catch (err) {
    return next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }
    const normalizedEmail = String(email).trim().toLowerCase();
    const user = await db.users.findOne({ email: normalizedEmail });
    if (!user || user.active === false) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }
    const valid = await bcrypt.compare(String(password), user.passwordHash);
    if (!valid) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }
    const token = signToken(user);
    return res.json({
      success: true,
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    return next(err);
  }
});

router.get('/me', authenticate, async (req, res, next) => {
  try {
    const user = await db.users.findById(req.user.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    return res.json({ success: true, user: sanitizeUser(user) });
  } catch (err) {
    return next(err);
  }
});

router.put('/me', authenticate, async (req, res, next) => {
  try {
    const { name, phone, preferredLanguage, accessibilityNeeded } = req.body;
    const updates = {};
    if (typeof name === 'string' && name.trim()) updates.name = name.trim();
    if (typeof phone === 'string') updates.phone = phone.trim();
    if (['en', 'hi', 'mr'].includes(preferredLanguage)) updates.preferredLanguage = preferredLanguage;
    if (typeof accessibilityNeeded === 'boolean') updates.accessibilityNeeded = accessibilityNeeded;

    const updated = await db.users.updateById(req.user.id, updates);
    return res.json({ success: true, user: sanitizeUser(updated) });
  } catch (err) {
    return next(err);
  }
});

router.get('/history', authenticate, async (req, res, next) => {
  try {
    const history = await db.history.find({ userId: req.user.id }, { createdAt: -1 });
    return res.json({ success: true, history: history.slice(0, 40) });
  } catch (err) {
    return next(err);
  }
});

router.delete('/history/:id', authenticate, async (req, res, next) => {
  try {
    const item = await db.history.findById(req.params.id);
    if (!item || item.userId !== req.user.id) {
      return res.status(404).json({ success: false, message: 'History record not found.' });
    }
    await db.history.deleteById(req.params.id);
    return res.json({ success: true, message: 'History record removed.' });
  } catch (err) {
    return next(err);
  }
});

export default router;
