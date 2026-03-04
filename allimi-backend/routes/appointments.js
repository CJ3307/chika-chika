const express = require('express');
const { getDb } = require('../db/database');
const { isAuthenticated } = require('../middleware/auth');

const router = express.Router();

// List clinics
router.get('/clinics', (req, res) => {
  const db = getDb();
  const type = req.query.type; // 'nearby' or 'national'

  let clinics;
  if (type === 'nearby') {
    clinics = db.prepare('SELECT * FROM clinics WHERE is_nearby = 1').all();
  } else if (type === 'national') {
    clinics = db.prepare('SELECT * FROM clinics WHERE is_nearby = 0').all();
  } else {
    clinics = db.prepare('SELECT * FROM clinics').all();
  }

  clinics = clinics.map(c => ({ ...c, is_ad: !!c.is_ad, is_nearby: !!c.is_nearby }));
  res.json({ clinics });
});

// Book appointment
router.post('/', isAuthenticated, (req, res) => {
  const db = getDb();
  const userId = req.user.id;
  const { clinic_id, clinic_name, clinic_address, selected_teeth, tooth_symptoms, date, time } = req.body;

  if (!clinic_name || !date || !time) {
    return res.status(400).json({ error: 'clinic_name, date, and time are required' });
  }

  const result = db.prepare(`
    INSERT INTO appointments (user_id, clinic_id, clinic_name, clinic_address, selected_teeth, tooth_symptoms, date, time)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    userId,
    clinic_id || null,
    clinic_name,
    clinic_address || '',
    JSON.stringify(selected_teeth || []),
    JSON.stringify(tooth_symptoms || {}),
    date,
    time
  );

  const appointment = db.prepare('SELECT * FROM appointments WHERE id = ?').get(result.lastInsertRowid);
  appointment.selected_teeth = JSON.parse(appointment.selected_teeth || '[]');
  appointment.tooth_symptoms = JSON.parse(appointment.tooth_symptoms || '{}');

  res.json({ appointment });
});

// List user appointments
router.get('/', isAuthenticated, (req, res) => {
  const db = getDb();
  const appointments = db.prepare(
    'SELECT * FROM appointments WHERE user_id = ? ORDER BY date DESC, time DESC'
  ).all(req.user.id);

  const parsed = appointments.map(a => ({
    ...a,
    selected_teeth: JSON.parse(a.selected_teeth || '[]'),
    tooth_symptoms: JSON.parse(a.tooth_symptoms || '{}')
  }));

  res.json({ appointments: parsed });
});

// Update appointment
router.put('/:id', isAuthenticated, (req, res) => {
  const db = getDb();
  const appointment = db.prepare('SELECT * FROM appointments WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);

  if (!appointment) {
    return res.status(404).json({ error: 'Appointment not found' });
  }

  const { date, time, status, selected_teeth, tooth_symptoms } = req.body;

  db.prepare(`
    UPDATE appointments SET
      date = COALESCE(?, date),
      time = COALESCE(?, time),
      status = COALESCE(?, status),
      selected_teeth = COALESCE(?, selected_teeth),
      tooth_symptoms = COALESCE(?, tooth_symptoms)
    WHERE id = ? AND user_id = ?
  `).run(
    date || null,
    time || null,
    status || null,
    selected_teeth ? JSON.stringify(selected_teeth) : null,
    tooth_symptoms ? JSON.stringify(tooth_symptoms) : null,
    req.params.id,
    req.user.id
  );

  const updated = db.prepare('SELECT * FROM appointments WHERE id = ?').get(req.params.id);
  updated.selected_teeth = JSON.parse(updated.selected_teeth || '[]');
  updated.tooth_symptoms = JSON.parse(updated.tooth_symptoms || '{}');

  res.json({ appointment: updated });
});

// Cancel appointment
router.delete('/:id', isAuthenticated, (req, res) => {
  const db = getDb();
  const appointment = db.prepare('SELECT * FROM appointments WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);

  if (!appointment) {
    return res.status(404).json({ error: 'Appointment not found' });
  }

  db.prepare('DELETE FROM appointments WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id);
  res.json({ message: 'Appointment cancelled' });
});

module.exports = router;
