const express = require('express');
const User = require('../models/User');
const { requireAuth, issueToken, clearToken } = require('../middleware/auth');

const router = express.Router();
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const str = (v) => (typeof v === 'string' ? v.trim() : '');

router.post('/register', async (req, res, next) => {
  try {
    const name = str(req.body.name);
    const email = str(req.body.email).toLowerCase();
    const password = typeof req.body.password === 'string' ? req.body.password : '';
    const phone = str(req.body.phone);

    if (!name) return res.status(400).json({ message: 'Name is required' });
    if (!EMAIL_RE.test(email)) return res.status(400).json({ message: 'Enter a valid email' });
    if (password.length < 8) return res.status(400).json({ message: 'Password must be at least 8 characters' });
    if (await User.exists({ email })) return res.status(409).json({ message: 'Email is already registered' });

    const user = await User.create({ name, email, password, phone: phone || undefined });
    issueToken(res, user._id);
    res.status(201).json({ user: user.toPublic() });
  } catch (err) {
    next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const email = str(req.body.email).toLowerCase();
    const password = typeof req.body.password === 'string' ? req.body.password : '';
    const user = await User.findOne({ email }).select('+password');
    // One generic message so the response never reveals which half was wrong.
    if (!user || !(await user.matchesPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    issueToken(res, user._id);
    res.json({ user: user.toPublic() });
  } catch (err) {
    next(err);
  }
});

router.post('/logout', (req, res) => {
  clearToken(res);
  res.json({ ok: true });
});

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: req.user.toPublic() });
});

module.exports = router;
