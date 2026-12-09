# The Link Shelf

Household PWA for saving Instagram, YouTube, and other links — via Telegram bot or the web UI. Built with Next.js on Vercel, Neon Postgres, and UI from the Stitch **Link Shelf PWA** project.

## Features

- Shared household password login
- Tag → optional subtag organization (**multiple top tags** per link)
- Telegram bot ingest (link → tag buttons / type)
- **Multi-link auto-tag** via Gemini (preview image + metadata; low confidence → uncategorized)
- **Uncategorized** shelf with sidebar badge
- Tag management (rename, merge, delete empty, reorder)
- Refresh preview / repair junk YouTube titles
- Manual **Add Link** in the app
- Favorites, search, edit notes/classification
- PWA **Share Target** (“Share to Link Shelf”)
- Installable PWA (Chrome, Edge, Brave, Android). In-app **Install app** uses `beforeinstallprompt`; iOS Safari shows Add to Home Screen steps. Navigations fall back to an offline page when the network is down.
- **Today’s eats** — daily food picks from cooking-tagged saves (SQL-tag RAG + Gemini; not invented recipes)
- **Friday movie** — Friday night picks from movie-tagged saves; mark **watched** to skip next time
- Telegram digests: food **daily 8PM IST**, movies **Friday 7PM IST** (same picks as `/today` and `/movies`)
- Auto-translate non-English titles/notes/descriptions to English on save (Gemini)

## Upcoming feature ideas

Hobby / free-tier friendly ideas that build on the existing Gemini, RAG, and Telegram setup. Rough priority order:

1. **Cron consolidation** — one daily dispatcher cron that fans out food, movies, and future weekly jobs (Vercel Hobby maxes out at 2 crons today).
2. **Semantic search (“Ask your shelf”)** — embed saves with Gemini + Neon `pgvector`; natural-language search in the PWA and Telegram `/find`. Unlocks better recommendation retrieval later.
3. **“From the vault” weekly digest** — Telegram resurfacing of 3–5 older saves so bookmarks don’t go stale.
4. **Recipe cards + grocery list** — extract ingredients/steps from food saves for `/today`; merge a grocery list and send it via Telegram.
5. **Duplicate / near-duplicate detection** — normalize share URLs; warn on save when an embedding-similar link already exists.
6. **Dead link checker** — weekly HEAD/GET batch; badge + filter for unavailable reels/videos.
7. **Shelf insights (`/stats`)** — saves-per-week, top tags, source breakdown, who saved what (SQL only; optional monthly Gemini blurb).
8. **Voice notes via Telegram** — voice memo after a link → Gemini transcription appended to notes (feeds search + recommendations).

## Setup

### 1. Neon database

1. In the [Vercel dashboard](https://vercel.com), create a project for this repo.
2. Add **Neon** from the [Vercel Marketplace](https://vercel.com/marketplace?category=storage) (free tier is enough).
3. Copy `DATABASE_URL` into your environment.

Or create a Neon project at [neon.tech](https://neon.tech) and paste the connection string.

Apply the schema:

```bash
cp .env.example .env.local
# set DATABASE_URL and other vars
npm run db:push
# or: psql "$DATABASE_URL" -f drizzle/0000_init.sql
```

### 2. Environment variables

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Neon Postgres connection string |
| `HOUSEHOLD_PASSWORD` | Shared login password |
| `HOUSEHOLD_SESSION_SECRET` | Long random string for signing cookies |
| `TELEGRAM_BOT_TOKEN` | From [@BotFather](https://t.me/BotFather) |
| `TELEGRAM_WEBHOOK_SECRET` | Random secret for webhook verification |
| `TELEGRAM_ALLOWED_USER_IDS` | Comma-separated Telegram user IDs |
| `TELEGRAM_DIGEST_CHAT_ID` | Optional: one chat for food/movie digests (else each allowed user) |
| `GEMINI_API_KEY` | Google AI Studio key (auto-tag + recommendations) |
| `GEMINI_MODEL` | Optional (default `gemini-3.1-flash-lite`; falls back through Flash-Lite / Flash) |
| `GEMINI_CONFIDENCE_THRESHOLD` | Optional (default `0.7`) |
| `GEMINI_BATCH_MAX` | Optional max URLs per message (default `5`) |
| `CRON_SECRET` | Bearer secret for Vercel cron routes |
| `FOOD_TAG_SLUGS` | Optional cooking top-tag slugs (default `recipes,recipe,cooking,food`) |
| `MOVIE_TAG_SLUGS` | Optional movie top-tag slugs (default `movies,movie,films,film`) |

Find your Telegram user ID via [@userinfobot](https://t.me/userinfobot). Get a Gemini key at [Google AI Studio](https://aistudio.google.com/apikey).

### 3. Telegram bot webhook

1. Create a bot with BotFather; copy the token.
2. Deploy the app to Vercel (or run locally with a tunnel).
3. Set the webhook (replace placeholders):

```bash
curl "https://api.telegram.org/bot$TELEGRAM_BOT_TOKEN/setWebhook" \
  -d "url=https://YOUR_DOMAIN/api/telegram/webhook" \
  -d "secret_token=$TELEGRAM_WEBHOOK_SECRET"
```

### 4. Local development

```bash
npm install
cp .env.example .env.local
# fill env vars, run db:push
npm run dev
```

Open [http://localhost:3000](http://localhost:3000), log in with `HOUSEHOLD_PASSWORD`.

### Bot flow

1. Send **one** URL → pick a tag button (or type `recipe/pasta` / `skip`).
2. Send **two or more** URLs in one message → Gemini auto-categorizes (uses title + preview image when available). High confidence gets tags; low confidence saves **uncategorized** for editing in the app.
3. Links appear in the PWA with OG title/thumbnail when available.

### Daily recommendations (RAG v1)

Picks are **retrieved** from your tagged saves first, then Gemini chooses/explains from that shortlist only (citations = save IDs / URLs). No inventing dinners or movies you never saved.

| Surface | Schedule (IST) | Cron (UTC) | Route |
| --- | --- | --- | --- |
| Food → `/today` + Telegram | Daily 8:00 PM | `30 14 * * *` | `/api/cron/daily-food` |
| Movies → `/movies` + Telegram | Friday 7:00 PM | `30 13 * * 5` | `/api/cron/friday-movies` |

Crons require `Authorization: Bearer $CRON_SECRET` (or `?secret=`). Use **Generate** on `/today` or `/movies` anytime to force a new run. Movie recs skip `is_watched` saves; toggle watched on movie-tagged cards.

## Design reference

Stitch HTML/screenshots live in [`design/stitch/`](design/stitch/). Screens: Household Login, Link Gallery, Recipes Shelf, Edit Link Classification.

## Stack

- Next.js App Router + Tailwind CSS v4
- Neon + Drizzle ORM
- Telegram Bot API webhook
- Google Gemini (auto-tag + grounded recommendations)
- Vercel Cron (`vercel.json`)
- `proxy.ts` for session gating (Next.js 16)
