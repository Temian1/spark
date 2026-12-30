# StorySpark — Exact Production Build Prompt for Codex / Claude

Copy everything below into Codex or Claude. Attach:
1. Muse StorySpark screenshots: Home, Search, Story, Reader, Write, Profile, Settings, Notifications, Creator Centre.
2. Existing catalogue source files if available: `lib/catalogue.ts`, `lib/chapters-1.ts`, `lib/chapters-2.ts`, `lib/chapters-3.ts`, `lib/chapters-4.ts`, and the 11 cover files.
3. Screenshots win over this text wherever they differ.

---

## 0. Mission — production platform, NOT a preview

Build **StorySpark** as a real, production, public platform for short Nigerian/African serial stories — not a demo, not a preview, not a mockup, not localStorage-only, not seeded fake activity.

StorySpark is a clean, mobile-first mini story platform. Readers discover serials in a social feed, follow writers, read short chapters, like, comment, save, share especially to WhatsApp, listen with voice reader, gift Spark Coins, and subscribe. Writers publish serial stories chapter by chapter, schedule drops, see analytics, earn from gifts/subscription, and redeem earned gift coins as airtime or payout.

Non-negotiable production rules:

- Real accounts, real database, real per-user private data. No shared guest identity for likes, saves, comments, follows, gifts, drafts, wallet, notifications or reading progress.
- Guests may read public stories and open share links. Any private action prompts sign-in and returns the user to exactly where they were.
- No fake stats. Do not seed invented likes, reads, followers, earnings, comments, rankings or testimonials. New stories/users start at real zero counts unless importing verified real data.
- No placeholder buttons pretending to work. Google Auth, payments, push notifications, airtime, payouts, scheduled publishing, search, moderation and admin must actually work in production, or be clearly disabled with honest copy until the owner switches them on.
- No secrets in code, Git, frontend, chat or files. All keys/tokens only in server/Vercel environment variables.
- The existing 11 Originals and all 57 chapters listed in section 12 must be imported in full. Do not rewrite, shorten, summarise or replace the prose with placeholder text. If the catalogue source files are not supplied to you, stop and ask for them instead of inventing replacement chapters.
- Preserve the loved StorySpark design exactly. Do not invent a different design, do not simplify pages away, do not add clutter. Screenshot-compare at 390px against the Muse references and fix differences yourself before claiming done.
- Mobile-first, desktop friendly, extremely fast on Nigerian mobile networks, installable PWA, system push notifications, dark mode, accessible, SEO/shareable story and chapter URLs.

## 1. Recommended production stack

Owner already has a Laravel/Filament/MySQL server and Vercel. Build for that unless the owner explicitly chooses otherwise:

- Frontend: Next.js + React + TypeScript + Tailwind CSS, deployed on Vercel, custom domain, installable PWA with service worker, offline chapter saving, Web Push.
- Backend API: Laravel + MySQL + Sanctum token/session auth + Socialite Google Auth + Filament admin panel, on the owner's server, HTTPS API subdomain.
- Queue worker + scheduler cron on the server: scheduled chapters, push notifications, emails, airtime jobs, payout jobs, ranking/badge recalculation, image processing.
- File storage: server storage or S3-compatible storage for covers, chapter images, avatars, Status cards. Compress/resize images on upload; serve WebP where possible; never serve multi-MB originals to readers.
- Payments: Paystack for subscription and Spark Coin top-up in Nigeria, webhook-verified server-side only. Never trust frontend payment success.
- Airtime redemption: WazobiaNet VTU API from Laravel server only, token from server `.env` only, instant auto-send, idempotency key, automatic coin refund on failure, no double-send on double-tap/retry.
- Email: transactional email for verification, password reset, security and important account notices.
- Analytics/error monitoring: privacy-respecting product analytics + server error logging/alerts. No selling user data.
- Backups: automated database + uploaded-files backups with a tested restore path before public launch.

Alternative single-stack choice only if owner approves: Next.js + Supabase. Do not build both backends. One source of truth for users, stories, coins and money.

## 2. Design system — exact

### Colours and surfaces

- Light background: `#faf7fc`
- Surface/card: `#ffffff`
- Surface-2 / soft panels: `#f4f1fa`
- Primary text: `#1b1426`
- Dim/secondary text: `#6f6480`
- Border: `#e8e1f2`
- Accent coral-red: `#e8492f`
- Green: `#0b6e4f`
- Gold: `#f2a007`
- Dark background: `#151020`; dark surfaces/borders derived warmly from the same palette, not pure grey/black.
- Warm editorial feel. Flat cards. Soft rounded corners, main radius about 18px. NO app-wide drop shadows. Separation by border, spacing and soft surface colour.
- Signature ankara pattern strip: thin colourful strip under header and/or on story hero. Keep tasteful, never covering text.
- Logo: open book + spark/flame mark, proper StorySpark wordmark. Use consistently in header, auth, PWA icon, share cards, emails and admin.

### Typography

- UI, headings, buttons, metadata: **Outfit**.
- Story titles, hooks where shown editorially, and reader body: **Source Serif 4**.
- Reader body must be highly readable: comfortable size, generous line-height, narrow measure on desktop, no justified-text rivers.
- Small metadata is genuinely small and quiet. Do not make every label a badge.

### Icons, motion and interaction rules

- SVG icons only in UI. No emoji as UI icons. Emoji may appear only inside user-written content/messages.
- Animations: heart-pop on like, gift burst on gifting, bottom-sheet rise, flame flicker on logo/streak, gentle card entrance, tab underline slide. Respect `prefers-reduced-motion`.
- Actions grouped into `⋯` dropdown menus instead of rows of competing buttons.
- Settings ONLY on the dedicated Settings page, opened from the profile gear. Dark mode and Voice Reader live in Settings → Preferences, never in the header.
- No red input focus borders anywhere. Focus state: accent/soft ring, clear and accessible. Error text explains the problem; do not rely on colour alone.
- Bottom navigation labelled tabs, active tab coral. Write is a labelled tab and the SINGLE entry to writing. NO floating post FAB anywhere.
- Header: logo left; search, notifications bell with unread count, and avatar as circles on the right. Avatar at the right of the header.
- Modals/bottom sheets layer above bottom navigation; sheet buttons are never covered by the nav. Sheets close by backdrop, close icon, swipe/down where appropriate, and Escape on desktop.
- Every screen has loading, empty, error and offline states. Empty states suggest the next useful action, never a dead blank page.
- Touch targets at least 44px. Colour contrast passes WCAG AA for text.

### Home-card metadata rules — do not break these

- Author level: tiny icon beside the full pen name only.
- Premium: small lock icon only.
- Category/genre: very small plain text in the metadata line, NOT a badge/pill.
- Tags: uniform small pills.
- Rankings never on Home.
- No Library / “Jump back in” module on Home.
- No subscription slide and no Gift button on Home cards. Money/creator features appear only when relevant.

## 3. Information architecture / routes

Production routes, all deep-linkable and shareable where public:

- `/` Home feed
- `/search` full-page search
- `/story/{slug}` story page
- `/story/{slug}/chapter/{number}` reader, canonical chapter URL
- `/library` saved, reading, liked, downloaded/offline
- `/write` writer home: stories, drafts, scheduled, analytics entry
- `/write/story/new`, `/write/story/{id}`, `/write/story/{id}/chapter/new`, `/write/story/{id}/chapter/{id}/edit`
- `/profile/{handle}` public writer/reader profile
- `/me` own profile
- `/notifications`
- `/rankings` Top Creators / Top Readers / levels / badges, off Home
- `/creator` Creator Centre: earnings, gifts, airtime redemption, payout, analytics
- `/subscription` plans, current plan, billing
- `/wallet` Spark Coins: balance, top-up, transactions, gift history
- `/settings` and settings sub-pages/sections
- `/auth/sign-in`, `/auth/sign-up`, `/auth/forgot-password`, `/auth/reset-password`, `/auth/verify-email`, Google callback
- `/about`, `/how-it-works`, `/terms`, `/creator-terms`, `/privacy`, `/refunds`, `/community-guidelines`, `/contact`
- `/admin` Filament admin, admin users only
- Tracked share links must open the exact story/chapter, with Open Graph title, hook, cover image and author.

Bottom nav: Home, Search or Library according to reference, Write, Notifications/Library, Profile — labelled, maximum 5, exactly as reference screenshots show. Do not add a sixth tab.

## 4. Pages — exact UI and behaviour

### 4.1 Home — reader-first feed

- Tabs: **For you / Following** only. Trending/New are folded into For you ranking, not extra tabs. Coral underline on active tab.
- For you: personalised/ranked feed using follows, genres read, completion, likes, recency, new-chapter drops and quality signals. Do not show the same story repeatedly in one session.
- Following: only stories/authors the signed-in user follows. Empty Following suggests stories with Follow buttons — never blank.
- Genre chips only for genres that actually have published stories. Selecting a chip filters feed without losing scroll position.
- First-run mood onboarding card: “Wetin you dey feel today?” with coloured mood pills, leading into a suitable Chapter 1. Dismissible, shown once, preferences saved to account/device.
- Continue Reading at top for returning readers: cover thumb, story, chapter, progress, one-tap resume. Only when real progress exists.
- Reading streak: slim auto-sliding banner row, same slim height as other banner rows, flame icon, current streak, next milestone. Not a big card.
- Featured-stories status row: horizontal circles with cover/avatar and ring, opens story. Must not duplicate the first feed card.
- Next-drop countdowns and “New chapter today” highlighting where a followed/scheduled story drops soon.
- Compact story cards; first cover/hook visible on first phone screen:
  - “Fresh” eyebrow where applicable
  - author avatar + full pen name + tiny level icon
  - metadata line: genre as very small plain text, chapter count, real read count, updated/drop time
  - “New chapter today” marker where true
  - gold content-note line where applicable
  - serif story title
  - hook text, 2–3 lines maximum
  - cover image with chapter/progress bar where applicable
  - hashtags/tags uniform pills
  - Like / Save / Share actions with text labels for first-time users, real counts, optimistic UI with server reconciliation
  - `⋯` menu: follow author, share, report, block author, hide story, copy link
- Infinite scroll/pagination with stable ordering, skeleton cards, pull-to-refresh on mobile where feasible.
- First-visit icon hints only once; do not nag returning readers.

### 4.2 Search

- Full-page search, not a tiny dropdown.
- Before typing: top-creator status circles, trending hashtags, populated genres, popular stories, recent searches for signed-in users.
- Live results as you type, debounced, server-side: stories, authors, hashtags/tags, genres.
- Filters: genre, status ongoing/completed, premium/free, newest/most read/most liked.
- Typo-tolerant search, Nigerian names/places handled well, no results state with suggestions.
- Search events logged for trending calculation, without exposing private searches.

### 4.3 Story page

- Full-bleed cover hero with ankara strip, genre/status pills on hero only, serif title, hook, description.
- Author row: avatar, pen name, handle, level icon, follower count, Follow/Following button.
- Stats row: real reads, likes, chapters, comments, updated date. No invented numbers.
- Content warning box where applicable, especially crime serials, before Chapter 1.
- Primary actions: Start reading / Continue Chapter N, Save, Share, Gift. Secondary actions in `⋯`: report, block author, copy link, WhatsApp Status card.
- Chapter list in order: number, title, word/read time, published date or scheduled drop date/time in Africa/Lagos, read/completed tick, like/comment counts where useful, small lock icon on premium chapters.
- Premium final chapters may be marked premium, but while Free Trial enforcement is OFF they remain readable and copy must say trial-open/unlocked honestly.
- Comments entry, related stories, more from author.
- Top gifters module only after real gifting activity passes an owner-set threshold; otherwise hidden.

### 4.4 Reader

- Clean serif chapter body, chapter number + title, author row, reading progress bar.
- Chapters maximum about 800–1,000 words in editorial guidance; editor warns above 1,000, does not silently truncate.
- 1–4 inline images per chapter, responsive, compressed, alt text, tap to view larger, lazy-loaded below fold.
- Slim expandable Listen bar, dropdown voice reader using device text-to-speech: play/pause, voice choice from device voices, rate control, stop. Not a large voice card. Handle browsers/devices with no voices honestly.
- Reader preferences from Settings: font size, line spacing, theme light/dark/sepia if in reference, applied instantly and saved.
- Bottom action bar: Like, WhatsApp Share, Gift, Next Chapter. Previous chapter access without clutter.
- Share menu: WhatsApp text + tappable canonical link, copy link, native share, X/Facebook where useful, and vertical WhatsApp Status image card 1080×1920 with cover on top, logo, title, hook, author, genre, call to action; preview in bottom sheet, image share where supported, Download and Copy Caption fallbacks.
- End of chapter: author question with one-tap reactions, Like, Gift, Next Chapter, comments.
- Comments: threaded replies, comment likes, writer reply highlighting, author badge on author comments, edit/delete own comment, report/block, moderation states, pagination.
- Progress saved automatically per user/device and synced to account: last chapter, scroll position, completed chapters, Continue Reading, streak update once per day.
- Offline saving: download chapter/story for offline reading in PWA, show downloaded state, remove download, respect premium access rules.
- Premium lock screen only when enforcement is ON and user lacks access: clear price/plan, unlock with subscription/coins if owner enables, no dark patterns.
- Scheduled/unpublished chapters are never readable by guessing URL.

### 4.5 Library

- Opens with reading: Continue Reading first.
- Tabs/sections: Reading, Saved, Liked, Downloaded, Following authors.
- Remove from saved/liked, mark chapter/story complete, download/remove offline, sort recently read/updated.
- Empty states point to Home/Search with one clear action.

### 4.6 Write / creator studio

- Pure readers see one “Become a creator” entry and three plain posting steps for first-time writers. Creator tools appear once a story exists.
- Create story: title, slug auto-generated with uniqueness check, genre, description/hook, tags/hashtags, cover upload with crop/preview, content warnings, status ongoing/completed/on hold, premium settings where allowed, language.
- Create/edit chapter: title, rich-enough plain editor with paragraphs, bold/italic, scene break, 1–4 image uploads with captions/alt text, word count, read time, author question, content warning override, save draft autosave, preview exactly as reader, publish now, schedule date/time Africa/Lagos.
- Drafts autosave server-side for signed-in writers, with last-saved time and conflict handling. Never lose a draft on refresh/network drop; queue and retry.
- Story management: chapter list, reorder chapters by drag/handle, edit, duplicate, unpublish, delete with confirmation, scheduled rows compact with `⋯` dropdown actions: edit, reschedule, publish now, cancel schedule, delete.
- Scheduled publishing runs automatically by server scheduler, publishes due chapters, notifies followers in-app + push where permitted, updates feed/search/SEO.
- Writer analytics: reads, unique readers, completion rate, likes, comments, saves, follows gained, shares, gifts, earnings, chapter-by-chapter drop-off, traffic source, date ranges, CSV export. Real data only.
- Creator onboarding: pen name/handle uniqueness, bio, avatar preset/upload, payout/airtime details, creator terms acceptance, tax/KYC fields only if legally required by payment/payout provider.
- Copyright/originality declaration on publish, plagiarism/report process, takedown workflow.

### 4.7 Profile — own and public

- Header/profile essentials visible, reduced/no shadow.
- Gold Spark Coin balance pill beside own profile name. Public profiles never show private balance, email, phone, payout or settings.
- Avatar, pen name, handle, level icon, bio, location if user chooses, joined date, follower/following counts with browsing lists, Follow/Following or Edit Profile.
- Own profile feed tabs: **Stories / Liked / Saved / Reading / About**.
- Public profile tabs: Stories / About, plus public liked only if user makes it public in privacy settings.
- 10 preset avatars plus avatar upload in Edit Profile. Preset names: Storyteller, Danfo driver, Campus star, Market queen, Detective, Poet, DJ, Grandma tales, Super reader, Spark flame.
- Levels/badges shown tastefully; rankings/levels/badges and Top Creators/Top Readers live off Home, hidden until real activity thresholds.
- `⋯` menu on other writers: share profile, report, block. Own profile gear opens Settings.
- Blocked users cannot comment on, gift, follow or message the blocker; blocking is private.

### 4.8 Notifications

- In-app notification centre: new chapter from followed author/story, comment, reply, comment like, follow, gift received, streak reminder, scheduled chapter published/failed, subscription/payment, airtime redemption success/failure, payout, moderation decision, system announcement.
- Unread badge in header/nav, mark one/all read, deep link to exact story/chapter/comment/wallet item.
- System push notifications via PWA Web Push: permission requested only from a clear user action in Settings → Notifications or a contextual prompt, never on first page load.
- Notification preferences per category: in-app, push, email. Respect quiet hours if implemented.
- Push subscription stored per device/user, expired subscriptions cleaned, test notification button in Settings.

### 4.9 Rankings, levels and badges

- Rankings page off Home: Top Creators, Top Readers, Top Stories, period tabs week/month/all-time, real activity only.
- Reader levels and creator levels based on transparent points: reading completion, streak, comments, likes given/received, chapters published, followers, gifts.
- 19 badges, data-driven in admin so owner can edit name, icon, description, threshold and active state. Badge earned notification and profile display.
- Anti-gaming: rate limits, duplicate/self-like prevention, suspicious activity flags in admin, rankings recalculated server-side.
- Hide ranking/top-gifter modules until owner-set real activity thresholds are met.

### 4.10 Gifting, Spark Coins, wallet and airtime

- TikTok-style gift tipping in mobile bottom sheet/modal, on story pages and chapter ends only. Not on Home cards.
- Eight Nigerian Spark Coin gifts exactly:
  - Spark — 10 coins
  - Jollof — 25 coins
  - Danfo Ride — 50 coins
  - Aso-Ebi — 100 coins
  - Generator Fuel — 200 coins
  - Owambe Crown — 500 coins
  - Lagos Skyline — 1,000 coins
  - Golden Pen — 2,500 coins
- Gift flow: choose gift, quantity, optional message, recipient author/story/chapter context, total coins, balance before/after, confirm, gift burst animation, receipt, notification to creator, top gifters update.
- Two wallets/ledgers, clearly separated:
  - Trial/purchased spendable coins according to owner rules. Free-trial coins are spendable on gifts but NEVER redeemable as airtime/cash.
  - Earned coins from gifts received, redeemable.
  - Every movement in an immutable coin transaction ledger: type, amount, balance after, related story/chapter/gift/payment/redemption, idempotency key, timestamps.
- Coin top-up by Paystack with owner-configurable packs/prices in admin. Do not invent pack prices in code; seed only owner-approved prices. Webhook credits coins once only.
- Creator earnings model: 70% creator earnings share where subscription/premium revenue is shared, with interactive calculator in Creator Centre showing gross, platform share, creator share. Gift coin redemption value below is separate and must not be double-counted.
- Gift-to-airtime redemption, instant auto-send:
  - Rate: **₦1 per earned gift coin**
  - Minimum: **₦100**
  - Daily cap: **₦1,000 per user per day**
  - Denominations/amounts ₦100–₦1,000 within balance/cap
  - Networks: MTN, Glo, Airtel, 9mobile
  - User enters network + phone number, confirms number twice, sees coins deducted and expected airtime.
  - Server debits earned coins atomically, creates redemption with idempotency key, queues WazobiaNet send, token from server `.env` only.
  - Success: save provider transaction ID, notify user, show history.
  - Failure: automatic full coin refund, notify user, show reason in plain language, admin alert/log.
  - Double-tap, retry, queue retry or webhook replay must never double-send airtime or double-debit.
  - Feature stays OFF until reset WazobiaNet token is set server-side and owner enables it in admin. UI must not imply redemption is live before then.
- Payouts: bank payout details store only bank name, account name and last 4 digits in profile UI; full account details, if required for payout, encrypted server-side and never shown back in full. Payout requests, approval, status, failure/refund of coins, audit log.
- Fraud controls: velocity limits, new-account limits, self-gifting prevention, chargeback coin reversal, admin freeze wallet with reason and audit trail.

### 4.11 Subscription

- Free and Premium plans in naira, owner-configurable price, interval, benefits and trial length in admin. Do not hard-code invented prices.
- Current launch state: **Free Trial active, premium enforcement OFF, stories unlocked.** Owner toggle retained in admin/settings for launch.
- When enforcement is ON: premium chapters/finales lock for non-subscribers, subscribers read all, creator revenue share calculated, grace period and failed-payment dunning handled honestly.
- Paystack subscription checkout, webhook activation/renewal/cancellation, invoices/receipts, cancel anytime, access until period end, refund policy page.
- Subscription status visible in Settings and profile; no fake “Premium” badge without paid/trial entitlement.

### 4.12 Auth and account

- Continue with Google must be real Google OAuth in production. Email/password also supported with verification and password reset.
- Sign-up: name, pen name, unique handle, email, password, terms/privacy acceptance, age confirmation if required, mood/genre onboarding after account creation.
- Sign-in returns user to previous page/action. Session/token expiry handled gracefully, refresh without losing draft/progress.
- Account security: change email/password, active sessions/devices, sign out everywhere, delete account with data export option, deletion grace period and content handling explained.
- Rate limiting, bot protection, breached-password checks where feasible, audit log for admin/security events.
- Roles: guest, reader, creator, moderator, admin, super-admin. Least-privilege permissions in Filament and API.

## 5. Settings — complete

Settings is a dedicated page from profile gear. Sections with clear headings, saved confirmation, and no settings scattered elsewhere:

### Profile
- Pen name, handle, bio, avatar preset/upload, location visibility, website/social links if user chooses, public/private liked stories.

### Preferences
- Dark mode: light / dark / system.
- Voice Reader: enable, default device voice, rate, pitch where supported, test voice button.
- Reader: font size, line spacing, reader theme, auto-save progress, download on Wi-Fi only where browser allows.
- Language/locale: English (Nigeria), timezone Africa/Lagos default with user override.
- Reduced motion respect, data-saver image quality.

### Notifications
- System push enable/disable per device, test notification.
- Toggles: new chapters, comments/replies, follows, gifts, streaks, subscription/billing, airtime/payout, announcements; channels in-app/push/email.

### Subscription and billing
- Current plan, Free Trial status, renewal date, upgrade/cancel, payment method via Paystack, invoices, refund policy link.

### Spark Coins and Creator Centre entry
- Trial/spendable balance, earned/redeemable balance, top-up, transaction history, gift history, airtime redemption, payout details last-4, earnings calculator, creator terms.

### Privacy and safety
- Blocked users list/unblock, muted authors/tags, public activity controls, data export, account deletion, report history where appropriate.

### Help and legal
- How it works, FAQ/contact support, Terms, Creator Terms, Privacy, Refunds, Community Guidelines, About StorySpark, app version.

### Owner/admin-only settings in Filament, not public Settings
- Premium enforcement on/off, subscription prices/trial, coin packs, gift catalogue, airtime on/off/min/cap/rate, ranking thresholds, badge thresholds, featured stories, genre management, announcement banner, maintenance mode.

## 6. Functionality rules

- Like/save/follow/comment/gift/report/block are authenticated, idempotent toggles/actions with rate limits and server-side counts.
- Comments support replies, likes, edit/delete own, author highlighting, report, moderator hide/remove/restore, spam filters, banned-word review queue, blocked-user filtering.
- Moderation: report story/chapter/comment/profile, reason, admin queue, action audit, user notification, appeal/contact path, repeat-offender suspension.
- Search indexing updates on publish/edit/delete/schedule.
- Feed ranking must not promote reported/hidden/unpublished/premium-locked content incorrectly.
- Scheduled chapters: timezone Africa/Lagos stored in UTC, publish job every minute or at most every 15 minutes, failure alerts, follower notifications once only.
- Streaks: one per calendar day Africa/Lagos or user timezone, grace rules owner-configurable, no punishment copy.
- Continue Reading and progress sync across devices for signed-in users; guest progress on device merges after sign-in where safe.
- Share tracking: canonical URLs, UTM/share source, WhatsApp share count where measurable without invasive tracking.
- SEO: server-rendered public story/chapter/profile pages, meta/OG/Twitter cards, sitemap, robots, structured data for articles/books, canonical URLs, fast Core Web Vitals.
- Accessibility: semantic HTML, labels, focus visible, keyboard navigation, alt text, sufficient contrast, screen-reader announcements for toasts/sheets.
- Performance: image compression, lazy loading, code splitting, caching public pages, API pagination, database indexes, CDN/static caching, target fast first content on mid-range Android.
- Offline PWA: app shell, downloaded chapters, queued likes/comments/progress sync when back online, clear offline banner, update prompt for new version.

## 7. Backend data model

Implement migrations/models for at least:

- users, profiles, roles/permissions, sessions/devices, oauth accounts, password resets, email verifications
- genres, tags, stories, chapters, chapter_images, story_tags, content_warnings
- follows, likes, bookmarks/saves, reading_progress, chapter_completions, streaks, downloads
- comments, comment_likes, reports, blocks, mutes, moderation_actions
- notifications, push_subscriptions, notification_preferences
- subscriptions, plans, payments, invoices, webhook_events
- wallets, coin_transactions, gift_catalogue, gifts, top_gifters aggregation
- airtime_redemptions, payout_accounts, payout_requests
- levels, badges, user_badges, points_ledger, rankings snapshots
- writer_analytics daily aggregates, search_logs/trending terms, share_events
- admin audit_logs, settings, featured_stories, announcements
- media uploads with owner, type, size, dimensions, moderation status

Money/coin tables use integer minor units/coins, transactions, foreign keys, unique idempotency keys, and immutable ledger entries. Never update a balance without a ledger row.

## 8. API requirements

REST or equivalent typed API, versioned, authenticated where private, validated, paginated, rate-limited, consistent error format:

- Auth: register, login, logout, me, profile update, Google redirect/callback, email verify, password reset, sessions.
- Stories/chapters: feed, following feed, search, story detail, chapter detail, create/update/delete story/chapter, reorder, schedule, publish/unpublish, related, featured.
- Social: like, save/bookmark, follow, comments CRUD, comment like, report, block/mute.
- Library/progress: continue reading, progress update, completions, streak, downloads list.
- Notifications: list, unread count, mark read/all, preferences, push subscribe/unsubscribe/test.
- Creator: analytics, earnings, gifts received, payout details/requests.
- Wallet: balances, transactions, coin packs, top-up initialize/verify/webhook, gift send, airtime redeem/history.
- Subscription: plans, current, checkout, cancel, invoices, webhook.
- Rankings/levels/badges.
- Admin via Filament plus protected admin API only where needed.

Every write endpoint checks ownership/role. Scheduled, draft, deleted, blocked and premium content access enforced server-side, never only hidden in UI.

## 9. Filament admin

Admin panel for owner/moderators:

- Dashboard: users, creators, stories, chapters, reads, comments, gifts, coins issued/redeemed, subscription revenue, airtime sent/failed, reports pending, scheduled drops.
- Users: search, role, suspend/activate, wallet freeze, subscription status, audit history. No viewing user passwords or full payout secrets.
- Stories/chapters: featured, genre, status, premium, content warning, takedown/restore, catalogue import.
- Comments/reports/moderation queue with bulk actions and audit log.
- Genres/tags/badges/levels/gift catalogue/coin packs/plans/settings.
- Payments/subscriptions/webhooks, coin ledger, gifts, airtime redemptions with retry/refund controls that cannot double-send, payout queue.
- Notifications/announcements, push test, scheduled job health, failed jobs.
- Settings: premium enforcement, Free Trial, airtime enabled/rate/min/cap, ranking thresholds, maintenance mode, support email, legal page content.

## 10. Production operations and security

- Environments: local, staging, production. Staging uses test Paystack/WazobiaNet sandbox or disabled money features, never production money.
- Environment variables documented in `.env.example` with names only, no real values: app URL, frontend URL, DB, mail, Google OAuth, Paystack public/secret/webhook, WazobiaNet token, VAPID keys, storage, analytics, error monitoring.
- HTTPS everywhere, secure cookies, CORS restricted to production frontend domain, CSRF where session auth used, Sanctum token abilities/expiry.
- Input validation, output escaping/XSS prevention, SQL injection protection via ORM, file upload type/size/virus checks, image re-encoding.
- Webhook signature verification and replay protection for Paystack and any provider.
- Daily backups, restore test, uptime monitoring, queue/scheduler monitoring, disk alerts, log rotation.
- Privacy: collect minimum data, cookie consent where required, data export/delete, privacy policy matches actual analytics/push/payment providers.
- Legal pages reviewed by owner before charging money: Terms, Creator Terms, Privacy, Refunds, Community Guidelines, copyright/takedown, airtime terms.
- Remove all demo accounts, demo passwords, placeholder chapter text, fake stats and test payment data before production launch.

## 11. Genres

Genre system in admin, chips only when populated:

Romance, Campus, Drama, Revenge, Family, Gist, Thriller, Mystery, Horror, Comedy, Fantasy, Sci-Fi, Poetry, Crime.

Crime serials are fictionalised: invented names/places, inspired by real crime patterns, not reports of real cases, content warnings, dark comic-style images, no graphic gore, no instructions facilitating wrongdoing, no identifying real victims/suspects.

Future content direction after public launch, only when owner switches it on: up to 3 new Nigerian crime stories per day, 10–25 chapters each, daily drops, same fictionalisation and warning rules. Do not auto-publish unreviewed crime content in production.


## 12. Catalogue — all stories to import in full

Import **11 StorySpark Originals, 57 chapters** exactly. Painted-style covers for every story; do not replace with flat SVG/gradient placeholders in production. Each chapter: full prose from catalogue source, 1–4 inline images or image panels in the same painted/dark-comic style where applicable, author question, cliffhanger, read time, premium-finale flag where listed. Crime chapters 1–3 live at import and 4–10 scheduled daily 7:00pm Africa/Lagos unless owner changes launch schedule in admin. Other stories published/ongoing as in catalogue; no story marked completed unless owner confirms.

Do not import seeded demo likes/reads/follower counts as real production stats. Start production counts from real events only, unless owner supplies verified historical counts to import.

### 12.1 The Girl Who Never Reached Lesson
- Slug: `the-girl-who-never-reached-lesson`
- Genre: Crime
- Author: StorySpark Originals, handle `@storyspark`
- Hook: Temi left for evening lesson and never arrived. The town whispered yahoo boys. Detective Folake followed the expo money.
- Description: A fictionalised Nigerian crime serial. Invented names and places; inspired by real crime patterns, not a report of a real case.
- Tags: crime, nigeria, detective, exam-fraud, expo, kidnapping, police-investigation, true-crime-inspired
- Content warning: Kidnapping, blackmail and exam fraud involving students. A fictionalised story inspired by true-crime patterns in Nigeria — all names, the town and the lesson centre are invented.
- Cover palette: `#171321`, `#7a1f2b`, `#f5a623`; dark comic-style cover/panels; premium finale.
- Chapters (10): 1 The Last Bell; 2 Yahoo Boys; 3 The Expo List; 4 The Ransom Call; 5 The Teacher's Ledger; 6 Zainab's Lie; 7 Follow the Money; 8 The Unfinished Building; 9 The Marking Room; 10 Home Before Dawn.

### 12.2 The Last Guest of Room 9
- Slug: `the-last-guest-of-room-9`
- Genre: Crime
- Author: StorySpark Originals, handle `@storyspark`
- Hook: A guest checked into Room 9 and never checked out. Ritual fear was the cover. Ransom was the business.
- Description: A fictionalised Nigerian crime serial about fear used as cover for kidnapping and fraud.
- Tags: crime, nigeria, detective, ritual-fears, kidnapping, police-investigation, true-crime-inspired
- Content warning: Kidnapping, ransom and ritual fears. A fictionalised story inspired by true-crime patterns in Nigeria — every name, the town of Oke-Ayo and the Palm Grove Hotel are invented.
- Cover palette: `#101827`, `#5b2333`, `#ff5a3c`; dark comic-style cover/panels; premium finale.
- Chapters (10): 1 Checked In, Never Out; 2 The Ritual Rumour; 3 The Annex Door; 4 Moved in the Hour; 5 The Printed Note; 6 The Church Bell; 7 The Sacked Thief; 8 Old Room 9; 9 The Respectable Man; 10 Checked Out.

### 12.3 Last Bus to Yaba
- Slug: `last-bus-to-yaba`
- Genre: Romance
- Author: Adaeze Writes, handle `@adaeze`
- Hook: She missed the last bus. He offered his seat, his umbrella, and one dangerous promise.
- Description: Lagos rain, one danfo, and a love story that starts at the bus stop.
- Tags: lagos, love, danfo
- Cover palette: `#ff5a3c`, `#f5a623`, `#0e7c5b`; premium finale.
- Chapters (5): 1 The Seat He Gave Up; 2 Rain or Shine; 3 Mama's Questions; 4 The Abuja Contract; 5 Collect for Two.

### 12.4 Hostel Block C
- Slug: `hostel-block-c`
- Genre: Campus
- Author: Tunde Campus, handle `@tunde`
- Hook: Room 12 swore the generator money thief was a ghost. The ghost had a timetable.
- Description: Campus gist, hostel politics and a mystery between lectures.
- Tags: campus, hostel, gist
- Cover palette: `#0e7c5b`, `#123c33`, `#f5c04e`; premium finale.
- Chapters (5): 1 Room 12 and the Ghost; 2 The Charging Business; 3 The White Wrapper; 4 The Block Meeting; 5 Lights, Honestly.

### 12.5 Mama Nkechi's Will
- Slug: `mama-nkechis-will`
- Genre: Revenge
- Author: Chiamaka O., handle `@chiamaka`
- Hook: At the will reading, Mama left the house to the daughter nobody invited.
- Description: Family secrets, inheritance war and sweet revenge.
- Tags: family, will, revenge
- Cover palette: `#5b2333`, `#ff5a3c`, `#f5a623`; premium finale.
- Chapters (4): 1 The Daughter Nobody Invited; 2 The Nights; 3 The Contest; 4 The House That Feeds.

### 12.6 Aunty Bisi's Aso-Ebi War
- Slug: `aunty-bisis-aso-ebi-war`
- Genre: Gist
- Author: Funmi Gist, handle `@funmi`
- Hook: Two weddings. One lace. Aunty Bisi declared war in the family WhatsApp group.
- Description: Owambe drama, aso-ebi politics and aunties who never lose.
- Tags: owambe, aunty, wedding
- Cover palette: `#f5a623`, `#c2185b`, `#0e7c5b`; premium finale.
- Chapters (4): 1 One Lace, Two Weddings; 2 The WhatsApp War; 3 Owambe Day; 4 Different Queens.

### 12.7 The Chairman's Daughter
- Slug: `the-chairmans-daughter`
- Genre: Drama
- Author: Segun Ade, handle `@segun`
- Hook: She was meant to marry power. She chose the driver who knew every secret road.
- Description: Power, pride and a daughter who refused the script.
- Tags: power, family, drama
- Cover palette: `#1d3557`, `#457b9d`, `#f5a623`; premium finale.
- Chapters (4): 1 Meant to Marry Power; 2 The Secret Roads; 3 Saturday; 4 The Roads She Chose.

### 12.8 The Empty Chair at Christmas
- Slug: `the-empty-chair-at-christmas`
- Genre: Family
- Author: StorySpark Originals, handle `@storyspark`
- Hook: Every Christmas they set his chair. This year, somebody finally sat in it.
- Description: A warm family serial about grief, return and jollof diplomacy.
- Tags: christmas, family, home
- Cover palette: `#0e7c5b`, `#14532d`, `#ff5a3c`; premium finale.
- Chapters (3): 1 His Chair; 2 Somebody Sat in It; 3 Jollof Diplomacy.

### 12.9 The Passenger at 2AM
- Slug: `the-passenger-at-2am`
- Genre: Thriller
- Author: Kola Night, handle `@kola`
- Hook: The ride app showed no driver. The back seat was already warm.
- Description: A Lagos night thriller in short, sharp chapters.
- Tags: thriller, night, lagos
- Cover palette: `#111827`, `#374151`, `#ff5a3c`; premium finale.
- Chapters (4): 1 No Driver; 2 Three Knocks; 3 The Checkpoint; 4 The Warm Seat.

### 12.10 The Generator Committee
- Slug: `the-generator-committee`
- Genre: Comedy
- Author: Funmi Gist, handle `@funmi`
- Hook: NEPA took light. The compound formed a committee. The committee formed a crisis.
- Description: Compound comedy about fuel, noise and neighbours.
- Tags: comedy, compound, nepa
- Cover palette: `#f5a623`, `#ff5a3c`, `#1d1526`; premium finale.
- Chapters (4): 1 The Motion; 2 Fuel Money; 3 The Election; 4 NEPA Returns.

### 12.11 Seat Number 47
- Slug: `seat-number-47`
- Genre: Campus
- Author: Adaeze Writes, handle `@adaeze`
- Hook: Every lecture, seat 47 was saved for her. Nobody admitted saving it.
- Description: Campus romance with a mystery in the lecture hall.
- Tags: campus, romance, lecture
- Cover palette: `#7c3aed`, `#ff5a3c`, `#f5c04e`; premium finale.
- Chapters (4): 1 Saved for Her; 2 Seat 48, Empty; 3 The Hospital Visit; 4 Occupied, Permanently.

Catalogue author accounts to create/claim by owner, without fake follower counts: StorySpark Originals `@storyspark`, Adaeze Writes `@adaeze`, Tunde Campus `@tunde`, Chiamaka O. `@chiamaka`, Funmi Gist `@funmi`, Segun Ade `@segun`, Kola Night `@kola`. Owner controls these accounts and can later transfer pen names to real writers.

## 13. Build order

1. Repo, environments, CI, design tokens, fonts, logo, ankara strip, component library, screenshot comparison harness at 390px and desktop.
2. Database, auth Google/email, profiles/handles, roles, settings, privacy/block/report foundations.
3. Stories/chapters catalogue import in full, covers/images, story page, reader, progress, library, offline PWA.
4. Home feed, Following, search, featured, streak, mood onboarding, notifications in-app.
5. Write studio, drafts autosave, scheduling, analytics, moderation/admin Filament.
6. Comments/replies/likes, follows, rankings/levels/badges.
7. Wallet/ledger, gifts, Paystack coin top-up/subscription webhooks, Creator Centre, payout requests.
8. Push notifications, WhatsApp share/Status card, SEO/OG/sitemap, emails.
9. WazobiaNet airtime redemption behind admin switch, staging tests with fake provider, then owner-approved ₦100 live test to owner's own number after token reset and server `.env` setup.
10. Security, backups/restore test, performance, accessibility, legal pages, remove demo data/accounts, production launch checklist sign-off.

## 14. Acceptance check — do not claim done until all pass

### Design parity
Screenshot Home / Search / Story / Reader / Write / Profile / Settings / Notifications / Creator Centre at 390px mobile and desktop, side-by-side against Muse references. Check tokens `#faf7fc`, `#e8492f`, `#0b6e4f`, `#f2a007`, dark `#151020`, Outfit + Source Serif 4, ankara strip, header circles, For you/Following coral underline, mood card, compact cards with icon-only level/lock and small plain category, slim streak banner, featured status row, no FAB, no red input borders, no shadows, serif reader with slim Listen bar, gold coin pill on own profile, dark mode from Settings only, sheets above bottom nav. Fix differences yourself and re-screenshot.

### Production functionality
Test with real staging accounts on a real Android phone, signed in, not only guest/desktop:
- Google and email sign-up/in/out, verification, password reset, return-to-action after login.
- Read, progress sync, Continue Reading, streak, offline download and offline reading.
- Like/save/follow/comment/reply/comment-like/report/block, counts reconcile after refresh and on second device.
- Search stories/authors/tags, filters, empty results.
- Write story/chapter, image upload/compression, draft autosave/recovery, preview, publish, schedule, reorder, scheduled auto-publish + follower notification.
- Notifications in-app and system push on Android PWA, preferences respected.
- Gift each gift type, quantity/message, trial vs earned wallet separation, ledger balances, top gifters threshold.
- Paystack test subscription and coin top-up, webhook replay does not double-credit, cancel/renew/failure states.
- Premium enforcement OFF trial-open, then ON in staging locks correctly for non-subscribers and opens for subscribers.
- Airtime staging fake-provider success/failure/refund/idempotency/daily cap/minimum; production only after owner token reset, server env, admin switch, and approved ₦100 owner-number test.
- Admin moderation, featured, settings, audit log, failed jobs, backups restore.
- Share story/chapter to WhatsApp with tappable link and correct OG cover; WhatsApp Status card download/share.
- No demo accounts, placeholder prose, fake stats, exposed secrets, or placeholder buttons remain.

### Launch gate
Owner confirms on phone: design matches references, signed-in flows work, catalogue is complete 11 stories/57 chapters, legal/prices/domain/support email are set, money features are either live-tested or honestly switched off. Only then call StorySpark production-launched.
