<<<<<<< HEAD
# DealNest.pk — Backend Guide (Urdu + English)

Yeh aapki DealNest.pk website ke liye pura backend hai. Neeche har cheez step-by-step
samjhai gayi hai — kya bana hai, kaise chalana hai, aur aage kaise extend karna hai.

---

## 1. Kya bana hai? (What was built)

**Tech stack:** Node.js + Express + **PostgreSQL**

> ⚠️ **Update:** Yeh backend ab **PostgreSQL** use karta hai (pehle SQLite tha).
> Yeh migration isliye ki gayi taake website **free hosting** (Render.com) par
> chalayi ja sake — free hosting plans SQLite files ko safe nahi rakhte.
> Local par chalane ke liye bhi ek **free cloud database** (Neon.tech) chahiye —
> exact steps ke liye **`FREE_HOSTING_GUIDE.md`** file dekhain (isi folder mein hai).

### Project structure
```
dealnest-backend/
├── server.js              # Main entry point — sab routes yahan jud'te hain
├── db/
│   └── database.js        # Database schema + sample (seed) data (PostgreSQL)
├── routes/
│   ├── deals.js            # Products/deals API
│   ├── blog.js              # Blog posts API
│   ├── newsletter.js       # Newsletter signup API
│   ├── search.js            # Search API
│   ├── lists.js              # Top-picks & comparison-table API
│   └── wishlist.js          # Wishlist (heart button) API
├── middleware/
│   └── auth.js                # Admin-only routes ke liye simple key-check
├── public/
│   ├── index.html            # Aapki frontend (ab backend se connected)
│   ├── admin.html            # Admin panel — form se deals/blog add karein
│   └── search.html           # Search results page
├── .env                       # Secret settings (ADMIN_API_KEY, DATABASE_URL)
├── FREE_HOSTING_GUIDE.md      # Step-by-step: Neon + Render par free deploy karna
└── package.json
```

Frontend (`public/index.html`) mein maine JavaScript add ki hai jo yeh sections
**live backend se fetch** karti hai:
- Featured Deals
- Top 10 Picks
- Comparison Table
- Blog posts
- Newsletter subscribe forms (popup + inline)
- Wishlist heart button (❤️) — ab yeh actually database mein save hota hai
- Search bar — `/search.html?q=...` par working search results dikhata hai

---

## 2. Kaise chalayen (How to run it locally)

**Requirement:** Node.js installed hona chahiye (v18 ya usse zyada). Check karne ke liye:
```bash
node --version
```
Agar install nahi hai, [nodejs.org](https://nodejs.org) se LTS version install karein.

### Steps:
```bash
# 1. Project folder mein jayein
cd dealnest-backend

# 2. Dependencies install karein
npm install

# 3. .env file banayein (agar pehle se nahi hai)
cp .env.example .env
```
`.env` file kholain aur 2 cheezein set karein:
- `ADMIN_API_KEY` ko kisi strong secret se replace karein
- `DATABASE_URL` mein apni free Neon/Supabase Postgres connection string dalein
  — **`FREE_HOSTING_GUIDE.md`** mein Step 1 mein poora tareeqa hai ke yeh string
  kahan se milegi (2 minute ka kaam hai, free hai)

```bash
# 4. Server start karein
npm start
```
Ab browser mein **http://localhost:3000** kholain — aapki poori website live hai,
featured deals, top picks, comparison table aur blog sab **database se** aa rahe hain.

Pehli baar server start karne par, yeh khud database mein tables bana ke sample
(demo) data bhar dega — koi extra step nahi karna.

Development ke dauran, jab bhi aap `server.js` ya routes edit karein, `npm run dev`
use karein — yeh auto-restart karega.

---

## 3. API Endpoints — poori list

Base URL: `http://localhost:3000/api`

| Method | Endpoint | Kaam | Admin key chahiye? |
|---|---|---|---|
| GET | `/deals` | Sab deals (query: `?category=`, `?featured=1`, `?limit=`) | Nahi |
| GET | `/deals/:id` | Ek deal ki detail | Nahi |
| POST | `/deals` | Naya deal add karna | **Haan** |
| PUT | `/deals/:id` | Deal update karna | **Haan** |
| DELETE | `/deals/:id` | Deal delete karna | **Haan** |
| GET | `/blog` | Sab blog posts (`?limit=`) | Nahi |
| GET | `/blog/:slug` | Ek blog post full content ke saath | Nahi |
| POST | `/blog` | Naya blog post likhna | **Haan** |
| DELETE | `/blog/:id` | Blog post delete karna | **Haan** |
| POST | `/newsletter/subscribe` | Email subscribe karna (`{email}`) | Nahi |
| GET | `/newsletter/subscribers` | Sab subscribers ki list | **Haan** |
| GET | `/search?q=samsung` | Deals + blog posts mein search | Nahi |
| GET | `/top-picks/:listSlug` | e.g. `/top-picks/budget-phones-2025` | Nahi |
| GET | `/compare/:listSlug` | e.g. `/compare/best-smartphones` | Nahi |
| GET | `/wishlist/:sessionId` | Ek visitor ki wishlist | Nahi |
| POST | `/wishlist` | Wishlist mein add karna (`{session_id, deal_id}`) | Nahi |
| DELETE | `/wishlist` | Wishlist se hatana | Nahi |
| GET | `/health` | Server chal raha hai ya nahi, check karne ke liye | Nahi |

### Admin key kaise use karein?
Jo endpoints "Admin key chahiye" wale hain, un mein header add karein:
```
x-admin-key: YOUR_SECRET_KEY_FROM_ENV
```

**Example — naya deal add karna:**
```bash
curl -X POST http://localhost:3000/api/deals \
  -H "Content-Type: application/json" \
  -H "x-admin-key: YOUR_SECRET_KEY" \
  -d '{
    "name": "iPhone 16 Pro Max 256GB",
    "category": "Smartphones",
    "price": 449999,
    "old_price": 499999,
    "rating": 4.9,
    "review_count": 320,
    "badges": ["Hot"],
    "affiliate_url": "https://your-affiliate-link.com",
    "review_slug": "iphone-16-pro-max",
    "is_featured": 1
  }'
```
Yeh deal turant homepage par "Featured Deals" section mein nazar aayega — koi
frontend code change karne ki zaroorat nahi!

---

## 4. Naye deals/blog posts add karne ka aasan tareeqa

Har baar `curl` command likhna mushkil hai, is liye aap chahein to:
1. **Postman** ya **Insomnia** app use karein (GUI se API calls) — beginner-friendly.
2. Ya phir main aapke liye ek simple **admin panel** (web page jahan se form fill karke
   deals/blog add ho sakein) bhi bana sakta hoon — bas bataiye.

---

## 5. Website ko internet par live karna (Deployment)

Local par test hone ke baad, aap yeh backend kisi bhi Node.js hosting par daal sakte hain:

| Option | Free tier? | Mushkil level |
|---|---|---|
| **Railway.app** | Haan | Sabse asaan — GitHub connect karo, deploy ho jata hai |
| **Render.com** | Haan | Asaan |
| **Vercel** (serverless) | Haan | Thora setup chahiye (SQLite ke liye persistent disk zaroori) |
| **DigitalOcean / VPS** | Nahi (paid) | Zyada control, thora technical |

**Important:** SQLite file-based hai, is liye aisi hosting chunein jahan **persistent
storage/disk** mile (Railway, Render, ya VPS) — kuch serverless platforms (jaise
plain Vercel functions) har request par fresh filesystem dete hain, jahan SQLite
file save nahi rahegi. Agar aap serverless chahte hain to Postgres (e.g. Supabase
ya Neon ka free tier) par switch karna better hoga — main woh migration bhi kar
sakta hoon agar zaroorat pare.

Domain (`dealnest.pk`) ko apne hosting se connect karne ke liye, hosting provider
ke DNS instructions follow karein (usually A record ya CNAME add karna hota hai).

---

## 6. Security — production mein jaane se pehle

- [ ] `.env` file mein `ADMIN_API_KEY` ko ek strong random string se replace karein
      (generate karne ke liye: `openssl rand -hex 32` ya koi online generator)
- [ ] `.env` file ko kabhi GitHub par public push na karein (`.gitignore` mein already hai)
- [ ] Production mein CORS ko restrict karein (`server.js` mein `cors()` ki jagah
      `cors({ origin: 'https://dealnest.pk' })` use karein)
- [ ] Affiliate links ko real links se replace karein (`affiliate_url` field mein)
- [ ] Google Analytics ka `G-XXXXXXXXXX` ID apna real ID se replace karein

---

## 7. Aage kya add ho sakta hai (Future improvements)

- User login/signup (agar comments ya personalized wishlist chahiye across devices)
- Image upload support (abhi emoji-based images hain, real product photos ke liye
  Cloudinary ya S3 jaisi image storage add karni hogi)
- Admin dashboard (web UI se deals/blog manage karna, bina curl/Postman ke)
- Email service integration (jaise Mailchimp/Resend) taake newsletter subscribers
  ko actual emails bhej sakein
- Price-tracking automation (retailers se prices scrape/fetch karke auto-update)

Agar in mein se koi cheez chahiye, bata dijiye — main add kar dunga.

---

## 8. Quick troubleshooting

**"Cannot find module" error** → `npm install` dobara chalayein.

**Port 3000 already in use** → `.env` mein `PORT=3001` (ya koi aur free port) set karein.

**Database mein purana/galat data** → `db/dealnest.db` file delete kar dein aur server
dobara start karein — fresh sample data seed ho jayega.

**Frontend par data nahi aa raha** → Browser console (F12) kholain, errors dekhain.
Confirm karein ke `npm start` se backend chal raha hai aur `http://localhost:3000/api/health`
par `{"status":"ok"}` mil raha hai.
=======
# dealnest-backend
>>>>>>> 40101a56f6d31f830efed6a356d0341c3b786409
