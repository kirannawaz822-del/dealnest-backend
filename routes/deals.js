const express = require('express');
const router = express.Router();
const { pool } = require('../db/database');
const requireAdmin = require('../middleware/auth');

function formatDeal(row) {
  return {
    ...row,
    badges: row.badges || [],
    discount: row.old_price
      ? Math.round(((row.old_price - row.price) / row.old_price) * 100)
      : null,
  };
}

// GET /api/deals            -> all deals (optional ?category=&featured=1&limit=)
router.get('/', async (req, res) => {
  try {
    const { category, featured, limit } = req.query;
    let sql = 'SELECT * FROM deals WHERE 1=1';
    const params = [];

    if (category) {
      params.push(category);
      sql += ` AND category = $${params.length}`;
    }
    if (featured) {
      sql += ' AND is_featured = 1';
    }
    sql += ' ORDER BY created_at DESC';
    if (limit) {
      params.push(Number(limit));
      sql += ` LIMIT $${params.length}`;
    }

    const { rows } = await pool.query(sql, params);
    res.json(rows.map(formatDeal));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch deals' });
  }
});

// GET /api/deals/:id
router.get('/:id', async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM deals WHERE id = $1', [req.params.id]);
    if (!rows[0]) return res.status(404).json({ error: 'Deal not found' });
    res.json(formatDeal(rows[0]));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch deal' });
  }
});

// POST /api/deals           -> create new deal (admin only)
router.post('/', requireAdmin, async (req, res) => {
  try {
    const { name, category, image_emoji, price, old_price, rating, review_count, badges, affiliate_url, review_slug, is_featured } = req.body;

    if (!name || !category || price === undefined) {
      return res.status(400).json({ error: 'name, category and price are required' });
    }

    const { rows } = await pool.query(
      `INSERT INTO deals (name, category, image_emoji, price, old_price, rating, review_count, badges, affiliate_url, review_slug, is_featured)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING *`,
      [
        name, category, image_emoji || '📦', price, old_price || null,
        rating || 0, review_count || 0, JSON.stringify(badges || []),
        affiliate_url || '#', review_slug || null, is_featured ? 1 : 0,
      ]
    );
    res.status(201).json(formatDeal(rows[0]));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create deal' });
  }
});

// PUT /api/deals/:id        -> update deal (admin only)
router.put('/:id', requireAdmin, async (req, res) => {
  try {
    const { rows: existingRows } = await pool.query('SELECT * FROM deals WHERE id = $1', [req.params.id]);
    if (!existingRows[0]) return res.status(404).json({ error: 'Deal not found' });

    const existing = existingRows[0];
    const merged = { ...existing, ...req.body };
    const badgesJson = req.body.badges ? JSON.stringify(req.body.badges) : JSON.stringify(existing.badges || []);

    const { rows } = await pool.query(
      `UPDATE deals SET name=$1, category=$2, image_emoji=$3, price=$4, old_price=$5,
        rating=$6, review_count=$7, badges=$8, affiliate_url=$9, review_slug=$10, is_featured=$11
       WHERE id=$12 RETURNING *`,
      [
        merged.name, merged.category, merged.image_emoji, merged.price, merged.old_price,
        merged.rating, merged.review_count, badgesJson, merged.affiliate_url,
        merged.review_slug, merged.is_featured, req.params.id,
      ]
    );
    res.json(formatDeal(rows[0]));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update deal' });
  }
});

// DELETE /api/deals/:id     -> delete deal (admin only)
router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM deals WHERE id = $1', [req.params.id]);
    if (result.rowCount === 0) return res.status(404).json({ error: 'Deal not found' });
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete deal' });
  }
});

module.exports = router;
