const express = require('express');
const router = express.Router();
const { pool } = require('../db/database');
const requireAdmin = require('../middleware/auth');
const slugify = require('slugify');

// GET /api/blog             -> all posts (?limit=)
router.get('/', async (req, res) => {
  try {
    const { limit } = req.query;
    let sql = 'SELECT id, title, slug, tag, excerpt, image_emoji, read_time, published_at FROM blog_posts ORDER BY published_at DESC';
    const params = [];
    if (limit) {
      params.push(Number(limit));
      sql += ` LIMIT $${params.length}`;
    }
    const { rows } = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch blog posts' });
  }
});

// GET /api/blog/:slug       -> single post with full content
router.get('/:slug', async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM blog_posts WHERE slug = $1', [req.params.slug]);
    if (!rows[0]) return res.status(404).json({ error: 'Post not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch post' });
  }
});

// POST /api/blog            -> create new post (admin only)
router.post('/', requireAdmin, async (req, res) => {
  try {
    const { title, tag, excerpt, content, image_emoji, read_time } = req.body;
    if (!title || !content) return res.status(400).json({ error: 'title and content are required' });

    const slug = slugify(title, { lower: true, strict: true });

    const { rows } = await pool.query(
      `INSERT INTO blog_posts (title, slug, tag, excerpt, content, image_emoji, read_time)
       VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
      [title, slug, tag || 'Article', excerpt || '', content, image_emoji || '📝', read_time || '5 min read']
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create post' });
  }
});

// DELETE /api/blog/:id      -> delete post (admin only)
router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM blog_posts WHERE id = $1', [req.params.id]);
    if (result.rowCount === 0) return res.status(404).json({ error: 'Post not found' });
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete post' });
  }
});

module.exports = router;
