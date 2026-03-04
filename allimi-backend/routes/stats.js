const express = require('express');
const { getDb, calculateStreak } = require('../db/database');
const { isAuthenticated } = require('../middleware/auth');

const router = express.Router();

// Dashboard data
router.get('/dashboard', isAuthenticated, (req, res) => {
  const db = getDb();
  const userId = req.user.id;
  const lang = req.query.language || 'ko';

  const streak = calculateStreak(userId);

  // Best streak
  const bestStreakRow = db.prepare(
    'SELECT MAX(verifications) as max FROM brushing_logs WHERE user_id = ?'
  ).get(userId);

  // Weekly data
  const today = new Date();
  const dayOfWeek = today.getDay();
  const monday = new Date(today);
  monday.setDate(today.getDate() - ((dayOfWeek + 6) % 7));

  const dayLabels = lang === 'ko'
    ? ['월', '화', '수', '목', '금', '토', '일']
    : lang === 'en'
    ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    : ['一', '二', '三', '四', '五', '六', '日'];

  const enabledAlarms = db.prepare(
    'SELECT COUNT(*) as count FROM alarms WHERE user_id = ? AND enabled = 1'
  ).get(userId).count;

  const weekHistory = dayLabels.map((label, idx) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + idx);
    const dateStr = date.toISOString().split('T')[0];
    const todayStr = today.toISOString().split('T')[0];

    if (dateStr > todayStr) {
      return { day: label, status: 'future', date: dateStr };
    }

    const log = db.prepare('SELECT * FROM brushing_logs WHERE user_id = ? AND date = ?').get(userId, dateStr);
    if (!log) {
      return { day: label, status: dateStr === todayStr ? 'today' : 'missed', date: dateStr };
    }

    const rate = enabledAlarms > 0 ? log.verifications / enabledAlarms : 0;
    if (rate >= 1) return { day: label, status: 'completed', date: dateStr };
    if (rate > 0) return { day: label, status: 'partial', date: dateStr };
    return { day: label, status: dateStr === todayStr ? 'today' : 'missed', date: dateStr };
  });

  // Weekly verifications count
  const mondayStr = monday.toISOString().split('T')[0];
  const weeklyVerifications = db.prepare(
    'SELECT COALESCE(SUM(verifications), 0) as total FROM brushing_logs WHERE user_id = ? AND date >= ?'
  ).get(userId, mondayStr).total;

  // Total verifications
  const totalVerifications = db.prepare(
    'SELECT COALESCE(SUM(verifications), 0) as total FROM brushing_logs WHERE user_id = ?'
  ).get(userId).total;

  // Completion rate (this week)
  const daysWithLogs = db.prepare(
    'SELECT COUNT(*) as count FROM brushing_logs WHERE user_id = ? AND date >= ? AND verifications > 0'
  ).get(userId, mondayStr).count;
  const daysSoFar = Math.min(dayOfWeek === 0 ? 7 : dayOfWeek, 7);
  const completionRate = daysSoFar > 0 ? Math.round((daysWithLogs / daysSoFar) * 100) : 0;

  // Achievements
  const achievements = db.prepare('SELECT * FROM achievements WHERE user_id = ?').all(userId);
  const achievementsMap = {};
  for (const a of achievements) {
    achievementsMap[a.achievement_type] = !!a.unlocked;
  }

  // Points
  const points = db.prepare('SELECT total_points FROM reward_points WHERE user_id = ?').get(userId);

  res.json({
    streak,
    bestStreak: bestStreakRow?.max || 0,
    weekHistory,
    weeklyVerifications,
    totalVerifications,
    completionRate,
    achievements: achievementsMap,
    totalPoints: points?.total_points || 0,
    enabledAlarms
  });
});

// Brushing log history
router.get('/brushing-log', isAuthenticated, (req, res) => {
  const db = getDb();
  const limit = parseInt(req.query.limit) || 30;
  const offset = parseInt(req.query.offset) || 0;

  const logs = db.prepare(
    'SELECT * FROM brushing_logs WHERE user_id = ? ORDER BY date DESC LIMIT ? OFFSET ?'
  ).all(req.user.id, limit, offset);

  const parsed = logs.map(l => ({
    ...l,
    sub_items_completed: JSON.parse(l.sub_items_completed || '[]')
  }));

  res.json({ logs: parsed });
});

module.exports = router;
