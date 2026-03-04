const express = require('express');
const { getDb } = require('../db/database');
const { isAuthenticated } = require('../middleware/auth');

const router = express.Router();

// Get profile
router.get('/profile', isAuthenticated, (req, res) => {
  const db = getDb();
  const user = db.prepare(
    'SELECT id, name, email, profile_image, profile_emoji, phone, birth_date, gender, created_at FROM users WHERE id = ?'
  ).get(req.user.id);

  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  res.json({ profile: user });
});

// Update profile
router.put('/profile', isAuthenticated, (req, res) => {
  const db = getDb();
  const { name, email, phone, birth_date, gender, profile_emoji } = req.body;

  db.prepare(`
    UPDATE users SET
      name = COALESCE(?, name),
      email = COALESCE(?, email),
      phone = COALESCE(?, phone),
      birth_date = COALESCE(?, birth_date),
      gender = COALESCE(?, gender),
      profile_emoji = COALESCE(?, profile_emoji)
    WHERE id = ?
  `).run(name, email, phone, birth_date, gender, profile_emoji, req.user.id);

  const updated = db.prepare(
    'SELECT id, name, email, profile_image, profile_emoji, phone, birth_date, gender FROM users WHERE id = ?'
  ).get(req.user.id);

  res.json({ profile: updated });
});

// Update email
router.put('/email', isAuthenticated, (req, res) => {
  const db = getDb();
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ error: 'Email is required' });
  }

  db.prepare('UPDATE users SET email = ? WHERE id = ?').run(email, req.user.id);
  res.json({ message: 'Email updated', email });
});

// Change password (placeholder — OAuth users don't have passwords)
router.put('/password', isAuthenticated, (req, res) => {
  res.json({ message: 'Password change is not applicable for OAuth users' });
});

module.exports = router;
