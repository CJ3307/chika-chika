const express = require('express');
const multer = require('multer');
const path = require('path');
const { getDb, addPoints, checkAchievements } = require('../db/database');
const { isAuthenticated } = require('../middleware/auth');

const router = express.Router();

// Photo upload config
const storage = multer.diskStorage({
  destination: path.join(__dirname, '..', 'uploads'),
  filename: (req, file, cb) => {
    cb(null, `brush_${req.user.id}_${Date.now()}${path.extname(file.originalname)}`);
  }
});
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

// List all alarms
router.get('/', isAuthenticated, (req, res) => {
  const db = getDb();
  const alarms = db.prepare('SELECT * FROM alarms WHERE user_id = ? ORDER BY time ASC').all(req.user.id);

  const parsed = alarms.map(a => ({
    ...a,
    enabled: !!a.enabled,
    is_recommended: !!a.is_recommended,
    verified: !!a.verified,
    sub_items: JSON.parse(a.sub_items || '[]')
  }));

  res.json({ alarms: parsed });
});

// Add custom alarm
router.post('/', isAuthenticated, (req, res) => {
  const db = getDb();
  const { time, label } = req.body;

  if (!time || !label) {
    return res.status(400).json({ error: 'time and label are required' });
  }

  const result = db.prepare(
    'INSERT INTO alarms (user_id, time, label, enabled, is_recommended, reason, sub_items) VALUES (?, ?, ?, 1, 0, "", "[]")'
  ).run(req.user.id, time, label);

  const alarm = db.prepare('SELECT * FROM alarms WHERE id = ?').get(result.lastInsertRowid);
  alarm.enabled = !!alarm.enabled;
  alarm.is_recommended = !!alarm.is_recommended;
  alarm.verified = !!alarm.verified;
  alarm.sub_items = JSON.parse(alarm.sub_items || '[]');

  res.json({ alarm });
});

// Update alarm
router.put('/:id', isAuthenticated, (req, res) => {
  const db = getDb();
  const alarm = db.prepare('SELECT * FROM alarms WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);

  if (!alarm) {
    return res.status(404).json({ error: 'Alarm not found' });
  }

  const { time, label, enabled, sub_items } = req.body;

  db.prepare(`
    UPDATE alarms SET
      time = COALESCE(?, time),
      label = COALESCE(?, label),
      enabled = COALESCE(?, enabled),
      sub_items = COALESCE(?, sub_items)
    WHERE id = ? AND user_id = ?
  `).run(
    time || null,
    label || null,
    enabled !== undefined ? (enabled ? 1 : 0) : null,
    sub_items ? JSON.stringify(sub_items) : null,
    req.params.id,
    req.user.id
  );

  const updated = db.prepare('SELECT * FROM alarms WHERE id = ?').get(req.params.id);
  updated.enabled = !!updated.enabled;
  updated.is_recommended = !!updated.is_recommended;
  updated.verified = !!updated.verified;
  updated.sub_items = JSON.parse(updated.sub_items || '[]');

  res.json({ alarm: updated });
});

// Delete alarm
router.delete('/:id', isAuthenticated, (req, res) => {
  const db = getDb();
  const alarm = db.prepare('SELECT * FROM alarms WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);

  if (!alarm) {
    return res.status(404).json({ error: 'Alarm not found' });
  }

  db.prepare('DELETE FROM alarms WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id);
  res.json({ message: 'Alarm deleted' });
});

// Verify brushing (photo upload)
router.post('/:id/verify', isAuthenticated, upload.single('photo'), (req, res) => {
  const db = getDb();
  const userId = req.user.id;
  const alarmId = req.params.id;

  const alarm = db.prepare('SELECT * FROM alarms WHERE id = ? AND user_id = ?').get(alarmId, userId);
  if (!alarm) {
    return res.status(404).json({ error: 'Alarm not found' });
  }

  // Simulate AI verification (80% success)
  const success = Math.random() > 0.2;

  if (!success) {
    return res.json({ success: false, message: 'Verification failed. Please try again.' });
  }

  // Mark alarm verified
  db.prepare('UPDATE alarms SET verified = 1 WHERE id = ?').run(alarmId);

  // Update brushing log
  const today = new Date().toISOString().split('T')[0];
  const enabledAlarms = db.prepare('SELECT COUNT(*) as count FROM alarms WHERE user_id = ? AND enabled = 1').get(userId).count;

  const existing = db.prepare('SELECT * FROM brushing_logs WHERE user_id = ? AND date = ?').get(userId, today);
  if (existing) {
    db.prepare(
      "UPDATE brushing_logs SET verifications = verifications + 1, total_alarms = ?, photo_path = ?, timestamp = datetime('now') WHERE user_id = ? AND date = ?"
    ).run(enabledAlarms, req.file?.path || null, userId, today);
  } else {
    db.prepare(
      'INSERT INTO brushing_logs (user_id, date, verifications, total_alarms, photo_path) VALUES (?, ?, 1, ?, ?)'
    ).run(userId, today, enabledAlarms, req.file?.path || null);
  }

  // Award points
  const lang = req.body.language || 'ko';
  addPoints(userId, 'brushing_verified', 10,
    lang === 'ko' ? '양치 인증' : lang === 'en' ? 'Brushing verified' : '刷牙验证'
  );

  // Check achievements
  checkAchievements(userId);

  res.json({ success: true, message: 'Verification successful', points_awarded: 10 });
});

// Reset all alarms verification (daily reset)
router.post('/reset-verification', isAuthenticated, (req, res) => {
  const db = getDb();
  db.prepare('UPDATE alarms SET verified = 0 WHERE user_id = ?').run(req.user.id);
  res.json({ message: 'All alarm verifications reset' });
});

module.exports = router;
