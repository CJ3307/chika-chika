const express = require('express');
const { getDb, addPoints } = require('../db/database');
const { isAuthenticated } = require('../middleware/auth');

const router = express.Router();

// Get points total + history
router.get('/', isAuthenticated, (req, res) => {
  const db = getDb();
  const userId = req.user.id;
  const limit = parseInt(req.query.limit) || 50;
  const offset = parseInt(req.query.offset) || 0;

  const points = db.prepare('SELECT total_points FROM reward_points WHERE user_id = ?').get(userId);
  const history = db.prepare(
    'SELECT * FROM points_history WHERE user_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?'
  ).all(userId, limit, offset);

  res.json({
    total_points: points?.total_points || 0,
    history
  });
});

// Redeem points
router.post('/redeem', isAuthenticated, (req, res) => {
  const db = getDb();
  const userId = req.user.id;
  const { points, description, language } = req.body;
  const lang = language || 'ko';

  if (!points || points <= 0) {
    return res.status(400).json({ error: 'Invalid points amount' });
  }

  const current = db.prepare('SELECT total_points FROM reward_points WHERE user_id = ?').get(userId);
  if (!current || current.total_points < points) {
    return res.status(400).json({ error: 'Insufficient points' });
  }

  db.prepare('UPDATE reward_points SET total_points = total_points - ? WHERE user_id = ?').run(points, userId);
  db.prepare(
    'INSERT INTO points_history (user_id, action, points, description) VALUES (?, ?, ?, ?)'
  ).run(userId, 'redeemed', -points, description || (lang === 'ko' ? '포인트 사용' : 'Points redeemed'));

  const updated = db.prepare('SELECT total_points FROM reward_points WHERE user_id = ?').get(userId);

  res.json({
    message: 'Points redeemed',
    remaining_points: updated.total_points
  });
});

module.exports = router;
