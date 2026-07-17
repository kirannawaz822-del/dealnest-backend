const express = require('express');
const router = express.Router();
const { pool } = require('../db/database');
const requireAdmin = require('../middleware/auth');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// POST /api/newsletter/subscribe   -> { email }
router.post('/subscribe', async (req, res) => {
  const { email, source } = req.body;

  if (!email || !EMAIL_REGEX.test(email)) {
    return res.status(400).json({ error: 'Please provide a valid email address' });
  }

  try {
    await pool.query('INSERT INTO newsletter_subscribers (email, source) VALUES ($1,$2)', [email, source || 'website']);
    res.status(201).json({ success: true, message: 'Subscribed successfully' });
  } catch (err) {
    if (err.code === '23505') { // unique_violation
      return res.status(200).json({ success: true, message: 'You are already subscribed' });
    }
    console.error(err);
    res.status(500).json({ error: 'Something went wrong' });
  }
});

// GET /api/newsletter/subscribers  -> admin only, list all subscribers
router.get('/subscribers', requireAdmin, async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT id, email, subscribed_at, source FROM newsletter_subscribers ORDER BY subscribed_at DESC');
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch subscribers' });
  }
});

module.exports = router;
