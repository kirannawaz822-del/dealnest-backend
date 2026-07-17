const express = require('express');
const router = express.Router();
const { pool } = require('../db/database');

// GET /api/wishlist/:sessionId
router.get('/:sessionId', async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT d.* FROM wishlist w JOIN deals d ON d.id = w.deal_id WHERE w.session_id = $1`,
      [req.params.sessionId]
    );
    res.json(rows.map(r => ({ ...r, badges: r.badges || [] })));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch wishlist' });
  }
});

// POST /api/wishlist        -> { session_id, deal_id }
router.post('/', async (req, res) => {
  const { session_id, deal_id } = req.body;
  if (!session_id || !deal_id) return res.status(400).json({ error: 'session_id and deal_id are required' });

  try {
    await pool.query('INSERT INTO wishlist (session_id, deal_id) VALUES ($1,$2)', [session_id, deal_id]);
    res.status(201).json({ success: true });
  } catch (err) {
    if (err.code === '23505') return res.json({ success: true, message: 'Already in wishlist' });
    console.error(err);
    res.status(500).json({ error: 'Something went wrong' });
  }
});

// DELETE /api/wishlist      -> { session_id, deal_id }
router.delete('/', async (req, res) => {
  try {
    const { session_id, deal_id } = req.body;
    await pool.query('DELETE FROM wishlist WHERE session_id = $1 AND deal_id = $2', [session_id, deal_id]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update wishlist' });
  }
});

module.exports = router;
