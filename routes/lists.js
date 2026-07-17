const express = require('express');
const router = express.Router();
const { pool } = require('../db/database');

// GET /api/top-picks/:listSlug   -> ranked list e.g. /api/top-picks/budget-phones-2025
router.get('/top-picks/:listSlug', async (req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT * FROM top_picks WHERE list_slug = $1 ORDER BY rank ASC',
      [req.params.listSlug]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'List not found' });
    res.json({ list_slug: req.params.listSlug, list_title: rows[0].list_title, items: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch top picks' });
  }
});

// GET /api/compare/:listSlug     -> comparison table e.g. /api/compare/best-smartphones
router.get('/compare/:listSlug', async (req, res) => {
  try {
    const { rows: listRows } = await pool.query('SELECT * FROM compare_lists WHERE slug = $1', [req.params.listSlug]);
    const list = listRows[0];
    if (!list) return res.status(404).json({ error: 'Comparison not found' });

    const { rows: products } = await pool.query(
      'SELECT * FROM compare_products WHERE compare_list_id = $1 ORDER BY sort_order ASC',
      [list.id]
    );

    res.json({
      ...list,
      products: products.map(p => ({ ...p, specs: p.specs, is_winner: !!p.is_winner })),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch comparison' });
  }
});

module.exports = router;
