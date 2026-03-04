const express = require('express');
const { getCurrentTip } = require('../services/tipFetcher');

const router = express.Router();

// GET /api/tips/current — no auth required
router.get('/current', async (req, res) => {
  try {
    const language = req.query.language || 'ko';
    const tip = await getCurrentTip(language);
    res.json({ tip });
  } catch (err) {
    console.error('Tip fetch error:', err.message);
    res.status(500).json({ error: 'Failed to fetch tip' });
  }
});

module.exports = router;
