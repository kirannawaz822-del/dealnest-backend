const express = require('express');
const router = express.Router();
const { pool } = require('../db/database');

// GET /api/search?q=samsung   -> searches deals + blog posts by keyword
router.get('/', async (req, res) => {
  try {
    const q = (req.query.q || '').trim();
    if (!q) return res.json({ deals: [], blogPosts: [] });

    const like = `%${q}%`;

    const { rows: deals } = await pool.query(
      `SELECT id, name, category, price, old_price, rating, image_emoji, review_slug
       FROM deals WHERE name ILIKE $1 OR category ILIKE $1
       ORDER BY rating DESC LIMIT 20`,
      [like]
    );

    const { rows: blogPosts } = await pool.query(
      `SELECT id, title, slug, tag, excerpt
       FROM blog_posts WHERE title ILIKE $1 OR excerpt ILIKE $1
       ORDER BY published_at DESC LIMIT 10`,
      [like]
    );

    res.json({ query: q, deals, blogPosts });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Search failed' });
  }
});

module.exports = router;
