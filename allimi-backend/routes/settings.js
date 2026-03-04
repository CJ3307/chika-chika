const express = require('express');
const { getDb } = require('../db/database');
const { isAuthenticated } = require('../middleware/auth');

const router = express.Router();

// Get user settings
router.get('/', isAuthenticated, (req, res) => {
  const db = getDb();
  const settings = db.prepare('SELECT * FROM user_settings WHERE user_id = ?').get(req.user.id);

  if (!settings) {
    return res.json({
      settings: {
        notifications: true,
        sound: true,
        vibration: true,
        theme: 'light',
        auto_backup: true,
        photo_quality: 'high',
        language: 'ko'
      }
    });
  }

  res.json({
    settings: {
      notifications: !!settings.notifications,
      sound: !!settings.sound,
      vibration: !!settings.vibration,
      theme: settings.theme,
      auto_backup: !!settings.auto_backup,
      photo_quality: settings.photo_quality,
      language: settings.language
    }
  });
});

// Update settings
router.put('/', isAuthenticated, (req, res) => {
  const db = getDb();
  const userId = req.user.id;
  const { notifications, sound, vibration, theme, auto_backup, photo_quality, language } = req.body;

  db.prepare(`
    INSERT INTO user_settings (user_id, notifications, sound, vibration, theme, auto_backup, photo_quality, language)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(user_id) DO UPDATE SET
      notifications = COALESCE(excluded.notifications, notifications),
      sound = COALESCE(excluded.sound, sound),
      vibration = COALESCE(excluded.vibration, vibration),
      theme = COALESCE(excluded.theme, theme),
      auto_backup = COALESCE(excluded.auto_backup, auto_backup),
      photo_quality = COALESCE(excluded.photo_quality, photo_quality),
      language = COALESCE(excluded.language, language)
  `).run(
    userId,
    notifications !== undefined ? (notifications ? 1 : 0) : 1,
    sound !== undefined ? (sound ? 1 : 0) : 1,
    vibration !== undefined ? (vibration ? 1 : 0) : 1,
    theme || 'light',
    auto_backup !== undefined ? (auto_backup ? 1 : 0) : 1,
    photo_quality || 'high',
    language || 'ko'
  );

  const updated = db.prepare('SELECT * FROM user_settings WHERE user_id = ?').get(userId);
  res.json({
    settings: {
      notifications: !!updated.notifications,
      sound: !!updated.sound,
      vibration: !!updated.vibration,
      theme: updated.theme,
      auto_backup: !!updated.auto_backup,
      photo_quality: updated.photo_quality,
      language: updated.language
    }
  });
});

module.exports = router;
