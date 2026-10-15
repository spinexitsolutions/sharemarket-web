# Nivesh — Share Market Website + CMS

A dynamic, animation-heavy share market website built with **Next.js 16**, **Tailwind CSS v4**, **Framer Motion** and **Lenis** smooth scrolling, with a full **admin panel / CMS** to manage every piece of content.

## Features

**Website**
- Cinematic hero: word-by-word blur text reveal, mouse-parallax glow orbs, cursor spotlight, 3D-tilt live portfolio card with an animated chart (1D/1W/1M/1Y), floating "top gainer" and "AI signal" cards, scroll-out blur choreography
- Intro preloader (once per session), floating glass "island" navbar that hides on scroll, morphing hamburger + staggered full-screen mobile menu
- Live ticker tape and markets board (tabs, search, breadth bar, sparklines, price-flash on tick) — prices refresh every 2.5 s
- Scroll-driven manifesto where words un-blur and light up as you scroll
- Asymmetric bento feature grid with cursor-follow glow and animated candles
- Sticky horizontal-scroll "How it works" section
- Animated stat counters, infinite testimonial marquees, pricing plans, FAQ accordion, newsletter CTA, giant parallax footer wordmark
- Blog (`/blog`, `/blog/[slug]`) and full markets page (`/markets`)

**Admin panel** (`/admin`)
- Password login with signed, httpOnly session cookie
- Dashboard with stats, market snapshot and latest subscribers
- Edit hero, manifesto, CTA and site settings
- Full CRUD (add, duplicate, delete, drag-to-reorder) for stocks, blog posts, features, stats, steps, testimonials, plans and FAQs
- Drag-to-reorder and toggle home page sections
- Newsletter leads with CSV export
- Every save is live on the website instantly

## Getting started

```bash
npm install
cp .env.example .env.local   # then set ADMIN_PASSWORD and AUTH_SECRET
npm run dev                  # http://localhost:3000
```

Admin panel: http://localhost:3000/admin (default password `admin123` — **change it** via `ADMIN_PASSWORD`).

Production:

```bash
npm run build
npm start
```

## How content is stored

- `data/seed.json` — default demo content (committed)
- `data/content.json` — your edits from the admin panel (created on first save, git-ignored)
- `data/leads.json` — newsletter subscribers (git-ignored)

This file-based store works on any Node server or VPS with a persistent disk. For serverless hosts with a read-only filesystem (e.g. Vercel), swap the functions in `lib/store.ts` for a database (Postgres, MongoDB, Supabase…) — the rest of the app does not need to change.

## Market data

Prices are **simulated** (`lib/market.ts`): a deterministic random walk around each stock's base price set in the admin panel, so every visitor sees the same smoothly moving market without API keys. To use real data, replace `buildQuotes` with a call to your market-data provider and keep the same `Quote` shape.

## Project structure

```
app/(site)/        public pages (home, markets, blog)
app/admin/         login + protected CMS panel
app/api/           market feed, leads, admin content APIs
components/site/   website sections
components/admin/  CMS editors
components/ui/     animation primitives (BlurText, Reveal, Magnetic, Counter…)
lib/               types, schema, store, auth, market simulation
```
