import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { signToken, requireAuth } from '../middleware/auth.js';
import { asyncRoute } from '../middleware/error.js';

const router = Router();

function safeHandle(value, fallback) {
  const base = String(value || fallback || 'maker')
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, '')
    .slice(0, 22);
  return base.length >= 3 ? base : `${base || 'maker'}${Math.floor(Math.random() * 900 + 100)}`;
}

async function createUniqueUser({ name, handle, email, password, headline, bio, avatarColor }) {
  let candidate = safeHandle(handle, name);
  for (let i = 0; i < 8; i++) {
    if (!(await User.exists({ handle: candidate }))) break;
    candidate = `${safeHandle(handle, name).slice(0, 17)}${Math.floor(Math.random() * 900 + 100)}`;
  }
  const passwordHash = await bcrypt.hash(password, 10);
  return User.create({
    name: name.trim(),
    handle: candidate,
    email: email.trim().toLowerCase(),
    passwordHash,
    headline: headline || 'Idea explorer',
    bio: bio || '',
    avatarColor: avatarColor || ['violet', 'coral', 'mint', 'amber', 'sky'][Math.floor(Math.random() * 5)],
  });
}

router.post('/register', asyncRoute(async (req, res) => {
  const { name, handle, email, password } = req.body || {};
  if (!name?.trim() || !email?.trim() || !password || password.length < 6) {
    return res.status(400).json({ error: 'Name, email and a password of at least 6 characters are required.' });
  }
  if (await User.exists({ email: email.trim().toLowerCase() })) {
    return res.status(409).json({ error: 'An account with that email already exists.' });
  }
  const user = await createUniqueUser({ name, handle, email, password });
  res.status(201).json({ token: signToken(user), user });
}));

router.post('/login', asyncRoute(async (req, res) => {
  const { email, password } = req.body || {};
  const user = await User.findOne({ email: String(email || '').trim().toLowerCase() }).select('+passwordHash');
  if (!user || !(await bcrypt.compare(String(password || ''), user.passwordHash))) {
    return res.status(401).json({ error: 'Incorrect email or password.' });
  }
  res.json({ token: signToken(user), user: user.toJSON() });
}));

// One-click demo login so examiners can explore the community immediately.
router.post('/demo', asyncRoute(async (_req, res) => {
  let user = await User.findOne({ email: 'demo@lumen.app' });
  if (!user) {
    user = await createUniqueUser({
      name: 'Ava Nova',
      handle: 'avanova',
      email: 'demo@lumen.app',
      password: 'demo-password-2026',
      headline: 'Creative technologist · Web 2.0 enthusiast',
      bio: 'Collecting strange ideas, remixing them with Gemini, and building tiny corners of the internet.',
      avatarColor: 'coral',
    });
  }
  res.json({ token: signToken(user), user: user.toJSON() });
}));

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: req.user });
});

export default router;
