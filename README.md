# Nivesh — Share Market Website + CMS

A dynamic, animation-heavy Indian share market website built with **Next.js 16**, **Tailwind CSS v4**, **Framer Motion**, **Lenis** and **TradingView Lightweight Charts**, with a full **admin panel / CMS**.

Every feature works out of the box in **demo mode**. Paste API keys in **Admin → Integrations** to switch each one to live.

## Features

### Website
- Cinematic home page: blur text reveal, parallax glow, 3D live portfolio card, ticker tape, scroll-reveal manifesto, bento features, horizontal-scroll steps, testimonials, IPO spotlight, toolkit, pricing, blog, FAQ, newsletter
- **Live markets** board, plus a **stock page** for every symbol: candlestick/area chart (1D–5Y) with volume, live price, day range, key statistics, peers and JSON-LD for SEO
- **Stock screener**: presets, plus filters for sector, P/E, ROE, dividend yield, market cap, change and price. Columns are sortable
- **IPO centre** (open / upcoming / closed / listed, GMP, lot size, min investment)
- **News** (live GNews headlines, or the site's own posts)
- **Calculators**: SIP, lumpsum, goal planner, CAGR with animated growth charts
- **AI research assistant** (Claude), grounded in current prices. Answers in English, Hindi or Hinglish
- **User accounts**: sign-up with email OTP, login, password reset
- **Paper trading** with ₹10,00,000 of virtual cash: buy/sell, holdings, P&L, orders
- **Watchlist**, **price alerts** (in-app + email), **notifications** bell
- **Subscriptions**: Razorpay checkout with server-side signature verification, or a demo checkout
- Contact form, CMS-managed legal pages (Privacy, Terms, Disclaimer, Refund), dismissible demo banner
- `sitemap.xml`, `robots.txt`, per-page metadata, Google Analytics

### Admin panel (`/admin`)
- Dashboard: users, revenue, subscribers, integration status, market snapshot
- **Integrations & API keys**: paste keys, test the connection, see live/demo status
- **Users**: search, grant or remove plans, verify, disable, reset portfolio, delete, export CSV
- **Payments**: revenue and full payment log
- Content: hero, stats, manifesto, features, steps, testimonials, plans, FAQs, CTA, stocks, IPOs, blog posts, pages
- Drag-to-reorder and toggle home page sections
- **Media library**: drag-and-drop image uploads, which also work directly from blog cover fields
- Leads & contact messages (CSV export)
- **Security**: change the admin password. Login is rate-limited

## Integrations

| Feature | Provider | Where to get a key | Without a key |
|---|---|---|---|
| Live prices & charts | Twelve Data (NSE/BSE plan) or Zerodha Kite Connect | twelvedata.com · kite.trade | Simulated prices |
| Payments | Razorpay | Dashboard → Settings → API keys | Demo checkout |
| Emails (OTP, alerts, receipts) | Resend | resend.com/api-keys | OTP shown on screen |
| News | GNews | gnews.io | Shows your blog posts |
| AI assistant | Anthropic (Claude) | console.anthropic.com | Rule-based answers |
| Analytics | Google Analytics 4 | analytics.google.com | Off |

Notes:
- Kite access tokens expire daily, so paste a fresh one each morning. With Kite, charts stay simulated; Twelve Data supplies candle history too.
- If a provider fails, the site falls back to the simulator automatically instead of breaking.
- Keys are stored in `data/integrations.json` (git-ignored) and are only ever shown masked in the admin. Environment variables (see `.env.example`) override them.

## Getting started

```bash
npm install
cp .env.example .env.local   # set ADMIN_PASSWORD and AUTH_SECRET
npm run dev                  # http://localhost:3000
```

Admin: http://localhost:3000/admin (default password `admin123`; change it in Admin → Security).

Production: `npm run build && npm start`.

## Data storage

Everything lives in `data/`:

| File | Contents |
|---|---|
| `seed.json` | Default demo content (committed) |
| `content.json` | Your CMS edits |
| `app.json` | Users, portfolios, alerts, payments |
| `integrations.json` | API keys |
| `admin.json` | Admin password hash |
| `leads.json` | Newsletter and contact messages |
| `uploads/` | Uploaded images |

All of these except `seed.json` are git-ignored. This works on any Node server or VPS with a persistent disk. Back up the `data/` folder. On serverless hosts with a read-only filesystem (e.g. Vercel), replace `lib/json-file.ts` / `lib/store.ts` / `lib/users.ts` with a database.

## Project structure

```
app/(site)/          public pages (home, markets, stocks, screener, ipo, news, tools, assistant, account, checkout…)
app/admin/           login + protected CMS
app/api/             market, candles, news, ai, auth, me/*, checkout, admin/*
components/site      website sections & providers
components/stock     chart + trade/alert panels
components/account   user dashboard
components/pages     screener, IPO, calculators, assistant, checkout
components/admin     CMS editors
lib/                 store, users, auth, integrations, market data, payments, email, ai
```
