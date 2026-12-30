# StorySpark (standalone web app)

Mobile-first Nigerian/African short serial story platform: Next.js (App Router,
TypeScript, Tailwind) + Supabase, installable PWA with system (Web Push)
notifications. Free tools only; no paid services required to launch.

It runs immediately on seeded demo data (the 9 StorySpark Originals) with no
env vars. Add Supabase + VAPID env vars to turn on real accounts, data and push.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build check
```

## 1. Create the Supabase project (free)

1. Go to https://supabase.com → New project (free tier).
2. SQL Editor → paste `supabase/schema.sql` → Run. This creates all tables
   (profiles, stories, chapters, likes, comments, comment_likes, follows,
   bookmarks, progress, notifications, push_subscriptions, gifts,
   subscriptions) with Row Level Security.
3. Authentication → Providers: enable **Email** and **Google**
   (Google needs a free Google Cloud OAuth client; add the Supabase callback
   URL it shows you).
4. Project Settings → API: copy the Project URL, `anon` key and
   `service_role` key into your env vars (below). Never expose the
   service-role key to the browser — it is only read in API routes.

## 2. Generate Web Push (VAPID) keys (free)

```bash
npm run vapid
```

Copy the two printed lines into your env vars. Also invent a long random
`PUSH_ADMIN_SECRET` (protects the send endpoint) and set `VAPID_SUBJECT`
to `mailto:your@email`.

## 3. Environment variables

Copy `.env.example` to `.env.local` locally, and set the same keys in
Vercel → Project → Settings → Environment Variables:

| Variable | Where |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase Project Settings → API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase Project Settings → API |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase (server only) |
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY` | `npm run vapid` |
| `VAPID_PRIVATE_KEY` | `npm run vapid` (server only) |
| `VAPID_SUBJECT` | `mailto:you@example.com` |
| `PUSH_ADMIN_SECRET` | long random string you invent |
| `NEXT_PUBLIC_SITE_URL` | your deployed URL |

## 4. Push to GitHub

Create an empty private repo named `storyspark` on GitHub, then:

```bash
cd storyspark-web
git init
git add .
git commit -m "StorySpark standalone web app"
git branch -M main
git remote add origin https://github.com/<your-username>/storyspark.git
git push -u origin main
```

## 5. Deploy to Vercel (free Hobby plan)

1. https://vercel.com → Add New → Project → Import the `storyspark` repo.
2. Framework preset: Next.js (auto-detected; `vercel.json` is included).
3. Add every env var from step 3.
4. Deploy. Then set `NEXT_PUBLIC_SITE_URL` to the deployed URL and redeploy.
5. In Supabase → Authentication → URL Configuration, add your Vercel URL as
   Site URL and `https://<your-app>.vercel.app/**` as a redirect URL.

## 6. System notifications (how they work)

- `public/sw.js` is the service worker: offline shell + chapter caching,
  `push` handler shows the system notification, `notificationclick` opens
  the chapter.
- Settings → **Enable notifications** asks permission, subscribes with the
  VAPID public key, and stores the subscription via `POST /api/push/subscribe`
  (into Supabase `push_subscriptions` when configured).
- Send a notification (e.g. when a chapter drops):

```bash
curl -X POST https://<your-app>.vercel.app/api/push/send \
  -H "x-push-secret: $PUSH_ADMIN_SECRET" \
  -H "Content-Type: application/json" \
  -d '{"title":"New chapter: Seat Number 47","body":"Chapter 4 just dropped","url":"/read/seat-number-47/4"}'
```

  Add `"userId": "<profile-uuid>"` to target one reader; omit to broadcast.
  Dead subscriptions (404/410) are pruned automatically.
- iPhone: web push works after **Add to Home Screen** (iOS 16.4+), because
  the PWA manifest makes StorySpark installable. Android/Chrome works in-browser.
- In-app notifications live at `/notifications` and in the `notifications` table.

## What's working vs stubbed

Working now (seeded data): feed with For you/Following, genre chips,
featured-stories status row, compact cards (tiny level icon, small plain-text
category), story pages with shareable URLs, chapter reader with Listen (device
voices), text size, reactions + comments (local), WhatsApp share with a real
tappable link once deployed, search page (top creators, hashtags, genres,
popular), Library, Write with autosaved draft + word counter, profile with ⋯
dropdown, Settings, gift bottom sheet (trial coins), dark mode, PWA install +
offline chapters, push subscribe/send plumbing.

Stubbed / launch steps: real publishing, likes/comments/follows persistence,
rankings and earnings require wiring the UI actions to Supabase tables (schema
and RLS are ready; auth UI is wired and env-gated). Payments (Paystack/
Flutterwave), coin top-up, creator payouts, premium-lock enforcement and
scheduled-publish cron are designed in the schema/UI but not transacting yet —
nothing fakes a checkout. Cover art is gradient placeholders; drop real covers
into `public/` or Supabase Storage and set `cover_url`.

## Stack

Next.js 15 · React 19 · TypeScript · Tailwind CSS 3 · Supabase (Postgres,
Auth) · Web Push (VAPID) · PWA service worker. All free/open-source.
