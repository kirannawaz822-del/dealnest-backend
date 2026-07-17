require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');

const dealsRouter = require('./routes/deals');
const blogRouter = require('./routes/blog');
const newsletterRouter = require('./routes/newsletter');
const searchRouter = require('./routes/search');
const listsRouter = require('./routes/lists');
const wishlistRouter = require('./routes/wishlist');
const { initDb } = require('./db/database');

const app = express();
const PORT = process.env.PORT || 3000;

// ---- Security & core middleware ----
app.use(helmet({ contentSecurityPolicy: false })); // CSP off so inline styles/scripts in the demo HTML still work
app.use(cors());
app.use(express.json());

// Basic rate limiting to prevent abuse (100 requests / 15 min per IP for API routes)
const apiLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 100 });
app.use('/api/', apiLimiter);

// ---- API routes ----
app.use('/api/deals', dealsRouter);
app.use('/api/blog', blogRouter);
app.use('/api/newsletter', newsletterRouter);
app.use('/api/search', searchRouter);
app.use('/api', listsRouter);           // /api/top-picks/:slug, /api/compare/:slug
app.use('/api/wishlist', wishlistRouter);

app.get('/api/health', (req, res) => res.json({ status: 'ok', time: new Date().toISOString() }));

// ---- Serve the frontend (static files) ----
app.use(express.static(path.join(__dirname, 'public')));
app.get(/.*/, (req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ---- Error handler ----
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

async function start() {
  try {
    await initDb();
    console.log('✅ Database ready (tables created + seed data loaded if needed)');
  } catch (err) {
    console.error('❌ Database initialization failed:', err.message);
    process.exit(1);
  }

  app.listen(PORT, () => {
    console.log(`✅ DealNest backend running at http://localhost:${PORT}`);
  });
}

start();
