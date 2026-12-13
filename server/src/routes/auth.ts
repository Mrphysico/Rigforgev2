import bcrypt from 'bcryptjs';
import { Router, type Request, type Response } from 'express';
import { rateLimit } from 'express-rate-limit';
import mongoose from 'mongoose';
import {
  AUTH_COOKIE_NAME,
  authenticateToken,
  getAuthCookieOptions,
  sanitizeUser,
  signAuthToken,
} from '../middleware/auth.js';
import { User } from '../models/User.js';

const router = Router();
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const BCRYPT_ROUNDS = 12;

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Too many attempts. Please try again in 15 minutes.' },
});

router.post('/register', authLimiter, async (req: Request, res: Response) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ error: 'Database is not connected' });
  }

  const { name, email, password, phone } = req.body as Record<string, unknown>;

  const trimmedName = typeof name === 'string' ? name.trim() : '';
  const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  const rawPassword = typeof password === 'string' ? password : '';
  const trimmedPhone = typeof phone === 'string' && phone.trim() !== '' ? phone.trim() : undefined;

  if (trimmedName.length < 2) {
    return res.status(400).json({ error: 'Name must be at least 2 characters' });
  }

  if (!EMAIL_REGEX.test(normalizedEmail)) {
    return res.status(400).json({ error: 'Please provide a valid email address' });
  }

  if (rawPassword.length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters' });
  }

  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    return res.status(409).json({ error: 'An account with this email already exists' });
  }

  const passwordHash = await bcrypt.hash(rawPassword, BCRYPT_ROUNDS);
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const role = adminEmail && normalizedEmail === adminEmail ? 'admin' : 'customer';

  try {
    const user = await User.create({
      name: trimmedName,
      email: normalizedEmail,
      passwordHash,
      role,
      ...(trimmedPhone ? { phone: trimmedPhone } : {}),
    });

    const token = signAuthToken(user._id.toString(), user.role);
    res.cookie(AUTH_COOKIE_NAME, token, getAuthCookieOptions());

    return res.status(201).json({ user: sanitizeUser(user) });
  } catch (err) {
    if (
      err &&
      typeof err === 'object' &&
      'code' in err &&
      (err as { code?: number }).code === 11000
    ) {
      return res.status(409).json({ error: 'An account with this email already exists' });
    }
    throw err;
  }
});

router.post('/login', authLimiter, async (req: Request, res: Response) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ error: 'Database is not connected' });
  }

  const { email, password } = req.body as Record<string, unknown>;
  const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  const rawPassword = typeof password === 'string' ? password : '';

  if (!normalizedEmail || !rawPassword) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash');
  if (!user) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  const passwordValid = await bcrypt.compare(rawPassword, user.passwordHash);
  if (!passwordValid) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  const token = signAuthToken(user._id.toString(), user.role);
  res.cookie(AUTH_COOKIE_NAME, token, getAuthCookieOptions());

  return res.json({ user: sanitizeUser(user) });
});

router.post('/logout', (_req: Request, res: Response) => {
  const { maxAge: _ignored, ...clearOptions } = getAuthCookieOptions();
  res.clearCookie(AUTH_COOKIE_NAME, clearOptions);
  return res.json({ message: 'Logged out' });
});

router.get('/me', authenticateToken, (req: Request, res: Response) => {
  return res.json({ user: req.user });
});

export default router;
