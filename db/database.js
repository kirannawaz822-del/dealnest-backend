// db/database.js
// PostgreSQL connection + schema + seed data.
// Uses the DATABASE_URL environment variable (set this in your .env file
// or in your hosting provider's environment variables).

const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL && process.env.DATABASE_URL.includes('localhost')
    ? false
    : { rejectUnauthorized: false }, // most free Postgres hosts (Neon, Supabase, Render) require SSL
});

// ---------------------------------------------
// SCHEMA + SEED
// ---------------------------------------------
async function initDb() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS deals (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      image_emoji TEXT DEFAULT '📦',
      price INTEGER NOT NULL,
      old_price INTEGER,
      rating REAL DEFAULT 0,
      review_count INTEGER DEFAULT 0,
      badges JSONB DEFAULT '[]',
      affiliate_url TEXT DEFAULT '#',
      review_slug TEXT,
      is_featured INTEGER DEFAULT 0,
      created_at TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS top_picks (
      id SERIAL PRIMARY KEY,
      list_slug TEXT NOT NULL,
      list_title TEXT NOT NULL,
      rank INTEGER NOT NULL,
      name TEXT NOT NULL,
      meta TEXT,
      price INTEGER NOT NULL,
      rating REAL DEFAULT 0,
      image_emoji TEXT DEFAULT '📱',
      review_slug TEXT
    );

    CREATE TABLE IF NOT EXISTS blog_posts (
      id SERIAL PRIMARY KEY,
      title TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      tag TEXT,
      excerpt TEXT,
      content TEXT,
      image_emoji TEXT DEFAULT '📝',
      read_time TEXT DEFAULT '5 min read',
      published_at TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS newsletter_subscribers (
      id SERIAL PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      subscribed_at TIMESTAMP DEFAULT NOW(),
      source TEXT DEFAULT 'website'
    );

    CREATE TABLE IF NOT EXISTS compare_lists (
      id SERIAL PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      subtitle TEXT
    );

    CREATE TABLE IF NOT EXISTS compare_products (
      id SERIAL PRIMARY KEY,
      compare_list_id INTEGER NOT NULL REFERENCES compare_lists(id),
      name TEXT NOT NULL,
      is_winner INTEGER DEFAULT 0,
      specs JSONB NOT NULL,
      sort_order INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS wishlist (
      id SERIAL PRIMARY KEY,
      session_id TEXT NOT NULL,
      deal_id INTEGER NOT NULL REFERENCES deals(id),
      created_at TIMESTAMP DEFAULT NOW(),
      UNIQUE(session_id, deal_id)
    );
  `);

  const { rows: dealCountRows } = await pool.query('SELECT COUNT(*)::int AS c FROM deals');
  if (dealCountRows[0].c > 0) return; // already seeded

  const deals = [
    { name: 'Samsung Galaxy S25 Ultra 12GB/256GB', category: 'Smartphones', image_emoji: '📱', price: 259999, old_price: 319999, rating: 4.9, review_count: 1240, badges: ['Hot', 'Deal'], affiliate_url: 'https://example-affiliate.pk/s25-ultra', review_slug: 'samsung-galaxy-s25-ultra', is_featured: 1 },
    { name: 'MacBook Air M3 8GB/256GB — Midnight', category: 'Laptops', image_emoji: '💻', price: 289999, old_price: 329999, rating: 4.8, review_count: 876, badges: ['New', 'Best Pick'], affiliate_url: 'https://example-affiliate.pk/macbook-air-m3', review_slug: 'macbook-air-m3', is_featured: 1 },
    { name: 'Sony WH-1000XM5 Noise Cancelling Headphones', category: 'Audio', image_emoji: '🎧', price: 54999, old_price: 72999, rating: 4.7, review_count: 2100, badges: ['Deal'], affiliate_url: 'https://example-affiliate.pk/sony-xm5', review_slug: 'sony-wh1000xm5', is_featured: 1 },
    { name: 'Samsung Galaxy A55 5G', category: 'Smartphones', image_emoji: '📱', price: 89999, old_price: null, rating: 4.8, review_count: 540, badges: [], affiliate_url: 'https://example-affiliate.pk/a55', review_slug: 'samsung-galaxy-a55', is_featured: 0 },
    { name: 'Infinix GT 20 Pro', category: 'Smartphones', image_emoji: '📱', price: 64999, old_price: null, rating: 4.6, review_count: 310, badges: [], affiliate_url: 'https://example-affiliate.pk/infinix-gt20', review_slug: 'infinix-gt-20-pro', is_featured: 0 },
    { name: 'Xiaomi 14C', category: 'Smartphones', image_emoji: '📱', price: 39999, old_price: null, rating: 4.5, review_count: 220, badges: [], affiliate_url: 'https://example-affiliate.pk/xiaomi14c', review_slug: 'xiaomi-14c', is_featured: 0 },
  ];
  for (const d of deals) {
    await pool.query(
      `INSERT INTO deals (name, category, image_emoji, price, old_price, rating, review_count, badges, affiliate_url, review_slug, is_featured)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
      [d.name, d.category, d.image_emoji, d.price, d.old_price, d.rating, d.review_count, JSON.stringify(d.badges), d.affiliate_url, d.review_slug, d.is_featured]
    );
  }

  const picks = [
    { list_slug: 'budget-phones-2025', list_title: 'Top 10 Budget Phones in Pakistan', rank: 1, name: 'Samsung Galaxy A55 5G', meta: 'Snapdragon 7s Gen 3 · 6.6" Super AMOLED · 50MP Camera', price: 89999, rating: 4.8, image_emoji: '📱', review_slug: 'samsung-galaxy-a55' },
    { list_slug: 'budget-phones-2025', list_title: 'Top 10 Budget Phones in Pakistan', rank: 2, name: 'Infinix GT 20 Pro', meta: 'Dimensity 8200 · 6.78" AMOLED · Gaming Mode', price: 64999, rating: 4.6, image_emoji: '📱', review_slug: 'infinix-gt-20-pro' },
    { list_slug: 'budget-phones-2025', list_title: 'Top 10 Budget Phones in Pakistan', rank: 3, name: 'Xiaomi 14C', meta: 'Helio G91 · 6.88" Display · 50MP AI Camera', price: 39999, rating: 4.5, image_emoji: '📱', review_slug: 'xiaomi-14c' },
    { list_slug: 'budget-phones-2025', list_title: 'Top 10 Budget Phones in Pakistan', rank: 4, name: 'Realme 13 Pro+', meta: 'Snapdragon 7s Gen 2 · 6.7" AMOLED · 50MP Sony Sensor', price: 74999, rating: 4.4, image_emoji: '📱', review_slug: 'realme-13-pro' },
    { list_slug: 'budget-phones-2025', list_title: 'Top 10 Budget Phones in Pakistan', rank: 5, name: 'Vivo V40 5G', meta: 'Snapdragon 7 Gen 3 · 6.78" AMOLED · 80W Charging', price: 79999, rating: 4.4, image_emoji: '📱', review_slug: 'vivo-v40' },
  ];
  for (const p of picks) {
    await pool.query(
      `INSERT INTO top_picks (list_slug, list_title, rank, name, meta, price, rating, image_emoji, review_slug)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
      [p.list_slug, p.list_title, p.rank, p.name, p.meta, p.price, p.rating, p.image_emoji, p.review_slug]
    );
  }

  const posts = [
    { title: 'Best Smartphones Under Rs. 50,000 in Pakistan (2025)', slug: 'best-phones-under-50000-pakistan', tag: 'Buying Guide', excerpt: 'Looking for a capable smartphone without breaking the bank? We tested 18 phones in this price range.', content: 'Full article content goes here...', image_emoji: '💡', read_time: '8 min read' },
    { title: 'MacBook Air M3 vs Dell XPS 13 — Which is Better for Students?', slug: 'macbook-air-m3-vs-dell-xps-13', tag: 'Review', excerpt: 'Two of the most popular slim laptops go head-to-head over 2 weeks of real-world student use.', content: 'Full article content goes here...', image_emoji: '🖥️', read_time: '12 min read' },
    { title: '10 Best Wireless Earbuds Under Rs. 10,000 in Pakistan', slug: 'best-earbuds-under-10000-pakistan', tag: 'Top List', excerpt: 'The wireless earbuds market has exploded in Pakistan — here are the best budget options.', content: 'Full article content goes here...', image_emoji: '🎧', read_time: '6 min read' },
  ];
  for (const p of posts) {
    await pool.query(
      `INSERT INTO blog_posts (title, slug, tag, excerpt, content, image_emoji, read_time)
       VALUES ($1,$2,$3,$4,$5,$6,$7)`,
      [p.title, p.slug, p.tag, p.excerpt, p.content, p.image_emoji, p.read_time]
    );
  }

  const { rows: listRows } = await pool.query(
    `INSERT INTO compare_lists (slug, title, subtitle) VALUES ($1,$2,$3) RETURNING id`,
    ['best-smartphones', 'Best Smartphones Compared', 'Find the best smartphone for your budget in Pakistan — 2025 edition.']
  );
  const compareListId = listRows[0].id;

  const compareProducts = [
    { name: 'Galaxy S25 Ultra', is_winner: 1, specs: { 'Price (PKR)': 'Rs. 259,999', 'Display': '6.9" QHD+ 120Hz', 'Processor': 'Snapdragon 8 Elite', 'Battery': '5,000 mAh', '5G Ready': true, 'S-Pen': true, 'Warranty (PK)': '1 Year Official', 'Our Rating': '4.9' } },
    { name: 'iPhone 16 Pro', is_winner: 0, specs: { 'Price (PKR)': 'Rs. 299,999', 'Display': '6.3" OLED 120Hz', 'Processor': 'Apple A18 Pro', 'Battery': '3,582 mAh', '5G Ready': true, 'S-Pen': false, 'Warranty (PK)': '1 Year Official', 'Our Rating': '4.8' } },
    { name: 'Pixel 9 Pro', is_winner: 0, specs: { 'Price (PKR)': 'Rs. 219,999', 'Display': '6.3" LTPO 120Hz', 'Processor': 'Tensor G4', 'Battery': '4,700 mAh', '5G Ready': true, 'S-Pen': false, 'Warranty (PK)': 'Import Warranty', 'Our Rating': '4.6' } },
    { name: 'OnePlus 13', is_winner: 0, specs: { 'Price (PKR)': 'Rs. 169,999', 'Display': '6.82" AMOLED 120Hz', 'Processor': 'Snapdragon 8 Elite', 'Battery': '6,000 mAh', '5G Ready': true, 'S-Pen': false, 'Warranty (PK)': '1 Year Official', 'Our Rating': '4.5' } },
  ];
  for (let i = 0; i < compareProducts.length; i++) {
    const p = compareProducts[i];
    await pool.query(
      `INSERT INTO compare_products (compare_list_id, name, is_winner, specs, sort_order) VALUES ($1,$2,$3,$4,$5)`,
      [compareListId, p.name, p.is_winner, JSON.stringify(p.specs), i]
    );
  }
}

module.exports = { pool, initDb };
