const express = require('express');
const { getDb, addPoints, unlockAchievement } = require('../db/database');
const { isAuthenticated } = require('../middleware/auth');

const router = express.Router();

// Get current survey data
router.get('/', isAuthenticated, (req, res) => {
  const db = getDb();
  const survey = db.prepare('SELECT * FROM survey_responses WHERE user_id = ?').get(req.user.id);

  if (!survey) {
    return res.json({ survey: null, completed: false });
  }

  survey.dental_history = JSON.parse(survey.dental_history || '[]');
  res.json({ survey, completed: true });
});

// Submit survey
router.post('/', isAuthenticated, (req, res) => {
  const db = getDb();
  const userId = req.user.id;
  const {
    last_checkup, brushing_frequency, flossing, sensitivity, bleeding,
    pain_level, pain_location, brushing_duration, brushing_technique,
    mouthwash_use, sugar_intake, smoking, dental_history, language
  } = req.body;

  const lang = language || 'ko';
  const dentalHistoryJson = JSON.stringify(dental_history || []);

  // Upsert survey
  db.prepare(`
    INSERT INTO survey_responses (
      user_id, last_checkup, brushing_frequency, flossing, sensitivity, bleeding,
      pain_level, pain_location, brushing_duration, brushing_technique,
      mouthwash_use, sugar_intake, smoking, dental_history
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(user_id) DO UPDATE SET
      last_checkup = excluded.last_checkup,
      brushing_frequency = excluded.brushing_frequency,
      flossing = excluded.flossing,
      sensitivity = excluded.sensitivity,
      bleeding = excluded.bleeding,
      pain_level = excluded.pain_level,
      pain_location = excluded.pain_location,
      brushing_duration = excluded.brushing_duration,
      brushing_technique = excluded.brushing_technique,
      mouthwash_use = excluded.mouthwash_use,
      sugar_intake = excluded.sugar_intake,
      smoking = excluded.smoking,
      dental_history = excluded.dental_history,
      completed_at = datetime('now')
  `).run(
    userId, last_checkup, brushing_frequency,
    flossing === true || flossing === 'yes' ? 1 : 0,
    sensitivity === true || sensitivity === 'yes' ? 1 : 0,
    bleeding === true || bleeding === 'yes' ? 1 : 0,
    pain_level || 0, pain_location || '', brushing_duration, brushing_technique,
    mouthwash_use === true || mouthwash_use === 'yes' ? 1 : 0,
    sugar_intake || '', smoking === true || smoking === 'yes' ? 1 : 0,
    dentalHistoryJson
  );

  // Award points for survey completion
  addPoints(userId, 'survey_completed', 100,
    lang === 'ko' ? '설문 완료' : lang === 'en' ? 'Survey completed' : '问卷已完成'
  );

  // Unlock achievement
  unlockAchievement(userId, 'surveyComplete');

  // Initialize brushing log for today
  const today = new Date().toISOString().split('T')[0];
  db.prepare(
    'INSERT OR IGNORE INTO brushing_logs (user_id, date, verifications, total_alarms) VALUES (?, ?, 0, 0)'
  ).run(userId, today);

  // Generate alarms based on survey
  db.prepare('DELETE FROM alarms WHERE user_id = ?').run(userId);
  const generatedAlarms = generateAlarms(userId, req.body, lang);

  res.json({
    message: 'Survey submitted',
    alarms: generatedAlarms,
    points_awarded: 100
  });
});

// Reset survey
router.delete('/', isAuthenticated, (req, res) => {
  const db = getDb();
  const userId = req.user.id;

  db.prepare('DELETE FROM survey_responses WHERE user_id = ?').run(userId);
  db.prepare('DELETE FROM alarms WHERE user_id = ?').run(userId);

  res.json({ message: 'Survey and alarms reset' });
});

function generateAlarms(userId, surveyData, lang) {
  const db = getDb();
  const insertAlarm = db.prepare(
    'INSERT INTO alarms (user_id, time, label, enabled, is_recommended, reason, sub_items) VALUES (?, ?, ?, 1, 1, ?, ?)'
  );

  const {
    brushing_frequency, sensitivity, bleeding, pain_level, last_checkup, flossing
  } = surveyData;

  const hasSensitivity = sensitivity === true || sensitivity === 'yes' || sensitivity === 1;
  const hasBleeding = bleeding === true || bleeding === 'yes' || bleeding === 1;
  const painLevelNum = parseInt(pain_level) || 0;
  const noRecentCheckup = last_checkup === 'over1year' || last_checkup === '6-12months';
  const alarms = [];

  // Morning alarm for everyone
  const morningLabel = lang === 'ko' ? '아침 양치' : lang === 'en' ? 'Morning Brushing' : '早晨刷牙';
  const morningReason = lang === 'ko' ? '기본 아침 구강 관리' : lang === 'en' ? 'Basic morning oral care' : '基础早晨口腔护理';
  insertAlarm.run(userId, '08:00', morningLabel, morningReason, '[]');
  alarms.push({ time: '08:00', label: morningLabel, reason: morningReason, sub_items: [] });

  // Evening alarm with conditional sub-items
  const eveningSubItems = [];
  if (hasBleeding || flossing === 'no' || flossing === false || flossing === 0) {
    eveningSubItems.push({
      id: 'floss',
      label: lang === 'ko' ? '치실 사용' : lang === 'en' ? 'Flossing' : '牙线使用',
      enabled: true,
      completed: false
    });
  }
  if (painLevelNum >= 5 || noRecentCheckup) {
    eveningSubItems.push({
      id: 'mouthwash',
      label: lang === 'ko' ? '구강청결제' : lang === 'en' ? 'Mouthwash' : '漱口水',
      enabled: true,
      completed: false
    });
  }

  const eveningLabel = lang === 'ko' ? '저녁 양치' : lang === 'en' ? 'Evening Brushing' : '晚间刷牙';
  const eveningReason = lang === 'ko' ? '취침 전 구강 관리 (가장 중요)' : lang === 'en' ? 'Pre-sleep oral care (most important)' : '睡前口腔护理（最重要）';
  insertAlarm.run(userId, '22:00', eveningLabel, eveningReason, JSON.stringify(eveningSubItems));
  alarms.push({ time: '22:00', label: eveningLabel, reason: eveningReason, sub_items: eveningSubItems });

  // Lunch alarm if low frequency or issues
  const freq = brushing_frequency;
  if (freq === 'once' || freq === 'twice' || hasBleeding || hasSensitivity) {
    const lunchLabel = lang === 'ko' ? '점심 양치' : lang === 'en' ? 'Lunch Brushing' : '午餐后刷牙';
    const lunchReason = hasBleeding
      ? (lang === 'ko' ? '잇몸 건강을 위해 점심 양치 권장' : lang === 'en' ? 'Lunch brushing recommended for gum health' : '建议午餐后刷牙以保护牙龈健康')
      : (lang === 'ko' ? '하루 3회 양치 권장' : lang === 'en' ? 'Three times daily brushing recommended' : '建议每天刷牙三次');
    insertAlarm.run(userId, '13:00', lunchLabel, lunchReason, '[]');
    alarms.push({ time: '13:00', label: lunchLabel, reason: lunchReason, sub_items: [] });
  }

  // Sensitivity toothpaste reminder
  if (hasSensitivity) {
    const sensLabel = lang === 'ko' ? '민감성 치약 사용 알림' : lang === 'en' ? 'Sensitivity Toothpaste Reminder' : '敏感牙膏提醒';
    const sensReason = lang === 'ko' ? '시린 증상이 있어 민감성 전용 치약 사용 권장' : lang === 'en' ? 'Sensitive toothpaste recommended for sensitive teeth' : '敏感牙齿建议使用专用牙膏';
    insertAlarm.run(userId, '08:05', sensLabel, sensReason, '[]');
    alarms.push({ time: '08:05', label: sensLabel, reason: sensReason, sub_items: [] });
  }

  return alarms;
}

module.exports = router;
