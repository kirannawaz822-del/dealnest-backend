# DealNest.pk — Bilkul Free Hosting Guide (Neon + Render)

Yeh guide aapko step-by-step apni website **bilkul free** live karwayegi. Code ab
**PostgreSQL** use karta hai (maine yeh migration kar di hai) taake data safe rahe.

Total 4 steps hain:
1. Free database banayein (Neon.tech)
2. Code ko GitHub par upload karein
3. Render.com par deploy karein
4. Test karein

---

## Step 1 — Free Database banayein (Neon.tech)

1. Browser mein [neon.tech](https://neon.tech) kholain
2. **Sign up** karein (GitHub ya Google account se aasani se ho jata hai)
3. Sign up hone ke baad woh khud ek naya project bana dega. Agar na bane to
   **"New Project"** click karein — naam kuch bhi rakh lein, jaise `dealnest`
4. Project ban jane ke baad, dashboard par **"Connection String"** ya
   **"Connection Details"** section dhoondain
5. Wahan ek string milegi jo aise dikhegi:
   ```
   postgresql://neondb_owner:AbCd1234@ep-cool-name-12345.us-east-2.aws.neon.tech/neondb?sslmode=require
   ```
6. Is **poori string ko copy** kar lein aur kahin safe jagah (Notepad mein) paste kar dein
   — agle steps mein chahiye hogi

---

## Step 2 — Code ko GitHub par upload karein

Agar aapne pehle kabhi GitHub use nahi kiya, koi baat nahi, yeh bilkul asaan hai.

1. [github.com](https://github.com) par account banayein (agar nahi hai)
2. Login hone ke baad, top-right **"+"** icon → **"New repository"** click karein
3. Repository name: `dealnest-backend` likhein
4. **Public** ya **Private** — dono chalega, **Private** zyada safe hai
5. Baaki options waise hi rehne dein, **"Create repository"** click karein

Ab VS Code ke terminal mein (apne `dealnest-backend` folder ke andar) yeh commands
ek-ek kar ke chalayein:

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/dealnest-backend.git
git push -u origin main
```

*(`YOUR_USERNAME` ki jagah apna GitHub username likhein — yeh URL aapko GitHub
ne repository banane ke baad khud dikhaya hoga, wahi copy kar sakte hain)*

Agar `git` command na chale, to pehle [git-scm.com](https://git-scm.com/downloads)
se Git install kar lein.

Push karte waqt GitHub username/password (ya token) maangega — GitHub ab password
ki jagah **Personal Access Token** use karta hai. Agar yeh maange to:
1. GitHub par **Settings → Developer settings → Personal access tokens → Generate new token**
2. Token banayein, copy kar ke password ki jagah paste kar dein

---

## Step 3 — Render.com par deploy karein

1. [render.com](https://render.com) par jayein, **"Get Started"** → GitHub se sign up karein
2. Dashboard mein **"New +"** → **"Web Service"** click karein
3. Apna `dealnest-backend` repository select karein (GitHub connect karne ko
   kahega, permission de dein)
4. Settings yeh set karein:
   - **Name:** `dealnest-backend` (ya koi bhi naam)
   - **Region:** Singapore ya jo bhi Pakistan ke sabse qareeb ho
   - **Branch:** `main`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type:** **Free**
5. Neeche **"Environment Variables"** section mein **"Add Environment Variable"**
   click kar ke yeh do add karein:

   | Key | Value |
   |---|---|
   | `ADMIN_API_KEY` | apni koi bhi strong secret key |
   | `DATABASE_URL` | Step 1 wali poori Neon connection string |

6. **"Create Web Service"** click karein

Render ab automatically build aur deploy karna shuru kar dega — 2-5 minute lagenge.
Logs mein dikhega, aur end mein aapko ek URL milega jaisa:
```
https://dealnest-backend.onrender.com
```

---

## Step 4 — Test karein

1. Wo URL browser mein kholain — aapki website live honi chahiye!
2. `https://dealnest-backend.onrender.com/admin.html` par admin panel bhi
   khulega — wahi `ADMIN_API_KEY` daal kar login karein jo Step 3 mein set ki thi
3. Ek test deal add kar ke dekh lein ke sab kaam kar raha hai

---

## Zaroori baatein (Free plan ki limitations)

- **Cold start:** Agar 15 minute tak koi visitor na aaye, Render aapki site ko
  "so" deta hai. Agla visitor aane par site ko wake up hone mein **30-60 second**
  lag sakte hain. Yeh sirf free plan ki baat hai.
- **Neon free tier:** Database bhi free hai, lekin agar bohot zyada traffic ho
  to limits lag sakti hain — chhoti/medium site ke liye kaafi hai.
- Jab bhi zaroorat pare, Render dashboard mein jaake paid plan par upgrade kiya
  ja sakta hai (cold start khatam ho jayega) — koi code change nahi chahiye hoga.

---

## Domain (dealnest.pk) connect karna

1. Render dashboard mein apni service kholain
2. **Settings → Custom Domain** → apna domain add karein (`dealnest.pk`)
3. Render aapko ek **CNAME record** dega
4. Apne domain registrar (jahan se `dealnest.pk` khareeda tha — Namecheap,
   GoDaddy, waghera) ke DNS settings mein jaake wahi CNAME record add kar dein
5. 10 minute se 24 ghante mein domain live ho jayega

---

## Kuch update karna ho to?

Jab bhi aap apna code (local computer par) change karein, use Render par live
karne ke liye bas yeh chalayein:
```bash
git add .
git commit -m "describe your change"
git push
```
Render khud detect kar ke naya version deploy kar dega.
