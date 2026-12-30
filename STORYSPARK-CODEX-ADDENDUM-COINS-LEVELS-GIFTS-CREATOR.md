# StorySpark — Codex Addendum: Spark Coins, Gifts, Levels, Leaderboard, Creator Account & Dashboard

Codex: you forgot these in the StorySpark build. Add them now, fully working, production-grade, matching the existing StorySpark design. Do not add them as decorative UI or placeholder pages. Every balance, point, gift, level, badge, ranking and earning below must be calculated server-side from real database records, shown correctly after refresh, and tested signed-in on mobile.

Existing design rules still apply: bg `#faf7fc`, accent `#e8492f`, green `#0b6e4f`, gold `#f2a007`, Outfit UI + Source Serif 4 story titles/reader, ankara strip, flat cards, no shadows, no red input borders, SVG icons not emojis, actions in `⋯` dropdowns, Settings only on Settings page, no post FAB, Write tab is single writing entry, no Gift button/subscription slide on Home cards, money features only when relevant, mobile bottom sheets above bottom nav.

---

## 1. Spark Coins — how they work

### 1.1 Three coin balances, never mixed

Every user wallet has three separate balances, displayed separately wherever money is shown:

1. **Trial coins** — free coins given during Free Trial / promotions. Spendable on gifts. NEVER redeemable as airtime or cash. Never withdrawable.
2. **Purchased coins** — bought with real money via Paystack coin top-up. Spendable on gifts. Not directly redeemable as airtime/cash by the buyer.
3. **Earned coins** — received by a creator from gifts. Redeemable as airtime at **₦1 per earned coin**, minimum **₦100**, maximum **₦1,000 per user per day**, and/or bank payout if owner enables payout. This is the only redeemable balance.

Profile gold coin pill shows total spendable coins for the owner only and opens Wallet. Wallet page shows all three balances separately with plain labels: Trial, Purchased, Earned (redeemable). Public profiles never show balances.

Free Trial starting balance: **1,000 trial coins** per new account during trial, granted once only, idempotent, labelled trial. Admin can change amount/on-off in admin settings. Do not grant again on login, refresh, device change or profile edit.

### 1.2 Coin ledger — source of truth

Create append-only `coin_transactions` ledger. Never update a balance without a ledger row in the same database transaction.

Each row: user, balance_type (`trial|purchased|earned`), direction (`credit|debit`), amount (integer coins), balance_after, type (`trial_grant|topup|gift_sent|gift_received|airtime_redeem|airtime_refund|payout|payout_refund|admin_adjustment|chargeback_reversal|expiry`), related story/chapter/gift/payment/redemption/payout id, idempotency_key unique, status, metadata, created_at.

Balances are derived/cached from ledger and reconciled by admin job. Admin coin adjustments require reason, permission and audit log. No negative balances. Concurrent gift/top-up/redeem requests must lock wallet row / use atomic updates so double-tap cannot double-spend.

### 1.3 Buying coins

- Wallet → Top up: owner-configurable coin packs in admin (coins, naira price, bonus coins, active). Do not hard-code invented pack prices; seed only owner-approved packs, otherwise show “Coin top-up coming soon” honestly.
- Paystack checkout server-initialised, webhook signature verified, coins credited once only by payment reference/idempotency, receipt + transaction history, failed/abandoned payment credits nothing.
- Chargeback/refund reverses unspent purchased coins first; if already gifted, flag account, freeze earned redemption pending admin review, record reversal entries. Never silently delete history.

### 1.4 Spending order

When gifting, spend **trial coins first, then purchased coins**. Earned coins are not spent on gifts by default; if owner later enables “gift from earned”, it must be explicit toggle with confirmation. Show balance before/after and which balance is used on confirmation.

---

## 2. Gifts — how they work

### 2.1 Gift catalogue exactly

Admin-editable gift catalogue, seeded with these eight Nigerian gifts, SVG/illustrated icons, no emoji UI:

| Gift | Coins |
|---|---:|
| Spark | 10 |
| Jollof | 25 |
| Danfo Ride | 50 |
| Aso-Ebi | 100 |
| Generator Fuel | 200 |
| Owambe Crown | 500 |
| Lagos Skyline | 1,000 |
| Golden Pen | 2,500 |

Admin can edit name, coin cost, icon/image, animation, active/order. Changing cost does not change past gifts.

### 2.2 Where gifting appears

- Story page: Gift button.
- Reader chapter end / bottom bar: Gift button.
- Creator profile: Gift button if creator account active.
- NOT on Home feed cards. NOT as subscription slide. Reader-first.

### 2.3 Gift flow

TikTok-style mobile bottom sheet/modal:

1. Recipient creator avatar/name, story/chapter context if from story/reader.
2. Gift grid with icon, name, coin cost. Selected gift highlighted gold/coral.
3. Quantity stepper 1, 5, 10, 50, 100 + custom quantity.
4. Optional message to creator, character limit, moderation filter.
5. Total coins, spendable balance, balance after, trial-first breakdown.
6. If insufficient: clear Top up button, no fake success.
7. Confirm Gift → server validates signed-in, recipient is active creator, not self-gifting, not blocked either way, sufficient balance, rate limit, idempotency key.
8. Server atomically debits sender trial/purchased, credits creator earned coins, writes both ledger rows + gift record, updates story/chapter gift totals, top gifters, creator earnings, XP/points, notifications.
9. Gift burst animation, success receipt, share thank-you option, creator notification in-app + push if permitted.
10. Gift appears in sender Wallet history, creator Dashboard → Gifts, story Top Gifters when threshold met.

Gift record: sender, creator, story, chapter nullable, gift_id, quantity, unit coins, total coins, message, status (`completed|reversed|refunded`), idempotency_key, created_at.

### 2.4 Gift rules / anti-fraud

- No self-gifting to own story/profile to farm earned coins/levels/leaderboard.
- Blocked users cannot gift each other.
- Rate limits per minute/day, new-account gift limits owner-configurable, suspicious velocity flags admin.
- Trial coins gifted become creator earned coins only under owner trial rules; because trial is free, admin must be able to cap trial-to-earned conversion / mark trial gifts non-redeemable if abuse appears. Default launch rule must be shown honestly in Creator Terms. Do not promise cash value the platform has not funded.
- Reversed/chargeback gifts reverse creator earned coins if unredeemed; if already redeemed, freeze future redemption and create admin case.
- Top Gifters on story page: ranked by total coins gifted to that story, avatar/name/total, period all-time + this week toggle, hidden until owner-set real threshold, privacy opt-out respected.

---

## 3. Levels, XP and badges — how they work

### 3.1 XP is not coins

XP/points are reputation only. XP cannot be bought, gifted, redeemed or transferred. Coins cannot buy levels. Keep `points_ledger` separate from `coin_transactions`.

Every XP award is a ledger row: user, track (`reader|creator`), action, points, related story/chapter/comment/gift, idempotency/daily-cap key, created_at. XP recalculates level server-side. Admin can edit point values/thresholds; changes apply going forward, history preserved.

### 3.2 Reader XP actions

Award once per qualifying action, with daily caps to stop farming:

- Complete a chapter: 10 XP, once per chapter per user.
- Complete a story: 50 XP bonus.
- Daily reading streak day: 5 XP, once per Africa/Lagos day.
- Like a chapter/story: 1 XP, max 20/day, removed if unliked same day.
- Save/bookmark: 2 XP, max 10/day.
- Comment that passes moderation: 5 XP, max 25/day; deleted/spam comment removes XP.
- Share story/chapter: 5 XP, max 15/day, tracked share only.
- Follow a creator: 3 XP, max 15/day.
- Send a gift: 1 XP per 10 coins gifted, max 100 XP/day, no XP for self/reversed gifts.
- Author question reaction: 2 XP once per chapter.

No XP for opening app, refreshing, rereading same chapter repeatedly, liking own content, or bot-like rapid actions.

### 3.3 Reader levels

| Level | Name | Total Reader XP |
|---:|---|---:|
| 1 | New Reader | 0 |
| 2 | Page Turner | 100 |
| 3 | Gist Lover | 300 |
| 4 | Chapter Chaser | 700 |
| 5 | Story Hunter | 1,500 |
| 6 | Night Reader | 3,000 |
| 7 | Bookworm | 5,500 |
| 8 | Super Reader | 9,000 |
| 9 | Story Elder | 14,000 |
| 10 | Spark Legend | 20,000 |

Reader level icon beside pen name in comments/profile/feed metadata tiny icon only. Levels page shows current level, XP progress bar to next, how to earn, badges, leaderboard position.

### 3.4 Creator XP actions

- Publish a chapter: 50 XP, once per chapter, removed if chapter deleted for violation.
- Publish a new story: 100 XP.
- Chapter reaches 100 real reads: 25 XP per milestone, milestones admin-configurable.
- Gain a follower: 2 XP, max 50/day, removed on unfollow same day.
- Receive a like: 1 XP, max 50/day.
- Receive a comment: 3 XP, max 60/day, spam/self comments excluded.
- Receive a gift: 1 XP per 10 earned coins, max 200/day, reversed gifts remove XP.
- Complete a story properly: 200 XP.
- Scheduled chapter publishes on time: 10 XP.

### 3.5 Creator levels

| Level | Name | Total Creator XP |
|---:|---|---:|
| 1 | New Writer | 0 |
| 2 | Pen Starter | 200 |
| 3 | Rising Writer | 600 |
| 4 | Serial Storyteller | 1,500 |
| 5 | Crowd Favourite | 3,500 |
| 6 | Star Creator | 7,000 |
| 7 | Bestseller | 12,000 |
| 8 | Master Storyteller | 20,000 |
| 9 | Literary Icon | 32,000 |
| 10 | Golden Pen Legend | 50,000 |

Creator level icon tiny beside full pen name on Home cards, story page, profile, search, leaderboard. Home card: level icon only, no big badge, category still very small plain text.

Level-up: notification, profile animation, badge check, leaderboard update. Level never drops from normal inactivity; only fraud/violation reversal can reduce XP, with audit/notification.

### 3.6 Badges — 19

Data-driven in admin: name, icon, track, description, threshold, active. Earned badge notification + profile/Levels page display. Seed these 19:

Reader: First Chapter, 7-Day Streak, 30-Day Streak, 100 Chapters Read, First Gift, Generous Gifter, Comment Star, Share Champion, Explorer (5 genres), Night Owl.
Creator: First Story, 10 Chapters Published, 1,000 Reads, 10,000 Reads, 100 Followers, 1,000 Followers, First Gift Received, Top Gifter Magnet, Completed Serial.

Badge progress shown where measurable. Hidden/secret badges only if owner enables. No badge for fake/demo activity.

---

## 4. Leaderboard, Top Readers and Top Creators

### 4.1 Leaderboard page

Route `/rankings`, off Home. Tabs:

- **Top Readers**
- **Top Creators**
- **Top Gifters**
- **Top Stories**

Period toggle: This Week / This Month / All Time. Africa/Lagos week/month boundaries. Rankings recalculated server-side by scheduled job + on qualifying events, cached, never calculated in frontend from fake data.

### 4.2 Scoring

- Top Readers score: Reader XP earned in period + chapters completed tie-breaker, then streak, then earliest reached.
- Top Creators score: Creator XP earned in period + real reads tie-breaker, then followers gained, then gifts received.
- Top Gifters score: total coins gifted in period, excluding self/reversed/trial-farmed flagged gifts, then number of distinct creators supported.
- Top Stories score: real reads, completion rate, likes, comments, saves, shares, gifts in period with anti-spam weighting; new-story boost capped so one viral day does not permanently dominate all-time.

Show rank, avatar, pen name/handle, level icon, score/XP, movement up/down/new, Follow button for creators. Current user pinned row “Your rank” even if outside top 100. Pagination/top 100.

### 4.3 Fairness / privacy

- Hide leaderboard modules on Home entirely. Rankings page may show empty state until real activity threshold met; do not seed fake names/scores.
- User privacy setting: appear on public leaderboard on/off. Opted-out users still see own rank privately, shown as Anonymous publicly only if owner chooses that rule; default hide opted-out from public list.
- Blocked users do not see each other where feasible.
- Admin can exclude flagged accounts, reset period scores for fraud, audit every exclusion.
- Demo/seed accounts excluded from production leaderboards.

---

## 5. Creator account — how it works

### 5.1 Becoming a creator

Every signed-in reader can tap **Become a creator** once. Creator account is same user account with creator role/profile activated, not a separate login.

Onboarding steps, mobile-friendly, save progress:

1. Pen name + unique handle check.
2. Bio, avatar preset/upload, main genres.
3. Creator Terms acceptance, copyright/originality declaration, content rules.
4. Payout/airtime setup optional at onboarding, required before redemption/payout: phone/network for airtime, bank name/account name/last-4 display for payout, full payout details encrypted server-side if collected.
5. Create first story or go to Creator Dashboard.

Pure readers see one Become a creator entry. Once creator active, Write tab opens Creator Dashboard / stories. Creator can pause public creator profile; stories/drafts/earnings remain private and intact.

### 5.2 Creator account states

`reader`, `creator_pending` if owner enables review, `creator_active`, `creator_paused`, `creator_suspended`. Suspended creators cannot publish/gift-receive/redeem until admin decision; readers see honest unavailable state, existing purchased access handled by policy. Admin approves/rejects/suspends with reason + audit + notification.

### 5.3 Creator public profile

Avatar, pen name, handle, creator level icon, bio, genres, follower/following, story count, total real reads, badges, Stories/About tabs, Follow, Gift, share/report/block in `⋯`. Never show email, phone, bank, coin balances, earnings or private analytics publicly.

---

## 6. Creator Dashboard — complete

Route `/creator`, also entry from profile `⋯`, Settings, Write tab for active creators. Mobile-first, desktop responsive, flat cards, no shadow, compact stat cards, charts lightweight.

### 6.1 Overview tab

- Creator level, XP progress to next level, badges earned, leaderboard rank.
- Stat cards: total reads, followers, likes, comments, gifts received coins, earned redeemable coins, estimated earnings, stories/chapters published.
- Period selector 7 days / 30 days / 90 days / all time; every stat/chart respects period.
- Alerts: scheduled chapter due, draft autosaved, payout/airtime failed, moderation action, payout details missing, new gift/comment/follower summary.
- Quick actions: New Story, New Chapter, View Public Profile, Redeem Airtime, Analytics.

### 6.2 Stories tab

- Story list: cover, title, genre small plain text, status ongoing/completed/on hold/draft, chapters, reads, likes, comments, gifts, updated, scheduled next drop.
- `⋯` actions: edit story, add chapter, reorder chapters, schedule, unpublish, duplicate, delete with confirmation, view public page, analytics for story.
- Chapter rows compact: number/title, status draft/scheduled/published/premium, drop date/time Africa/Lagos, reads/completion, `⋯` edit/reschedule/publish now/cancel schedule/delete.
- Draft autosave status, word count, image count, content warning, author question.

### 6.3 Analytics tab

Real data only, date range, CSV export:
Reads, unique readers, chapter completion rate, drop-off by chapter, likes, comments, saves, shares, follows gained/lost, gift coins/count, top stories/chapters, traffic source, search terms leading to stories, reader retention, best posting time based on real drops.
Charts: reads over time, earnings over time, chapter funnel. Empty states explain data appears after publishing/reads; no fake chart data.

### 6.4 Earnings & Gifts tab

- Balances: earned redeemable coins, pending coins if owner uses hold period, redeemed total, payout total, trial/purchased spendable shown separately and not confused with earnings.
- Earnings breakdown: gifts, subscription revenue share, premium unlocks if enabled, bonuses/campaigns, reversals/fees.
- Subscription/premium creator share: **70% creator / 30% platform** where owner enables revenue share, interactive calculator gross → platform share → creator share. Gift redemption ₦1/earned coin is separate; do not double-count.
- Gifts received list: sender, gift icon/name, quantity, coins, message, story/chapter, date, status. Filter by story/date/gift. Thank sender action/notification.
- Top gifters for creator and per story.
- Transaction ledger for creator earnings with export.

### 6.5 Redeem / Payout tab

Airtime redemption:
- Earned balance, rate ₦1/coin, min ₦100, daily cap ₦1,000, remaining cap today.
- Network MTN/Glo/Airtel/9mobile, phone number entered/confirmed twice, amount, coins deducted, confirm.
- Server atomic debit + idempotency + queued WazobiaNet send, token server `.env` only, instant auto-send, success receipt/provider transaction id, failure automatic coin refund + notification, history.
- Feature OFF until owner sets reset token server-side and enables in admin. UI says coming soon honestly before then; no fake success.

Bank payout if owner enables:
- Payout account bank/name/last-4 display, full details encrypted, change requires re-authentication.
- Request payout amount/minimum/fee shown before confirm, status pending/approved/paid/failed/refunded, admin approval, audit, notification.
- Coins debited/held on request, refunded automatically if payout rejected/failed.

### 6.6 Audience tab

Followers list, top readers of creator stories, top commenters, top gifters, follower growth chart, notify followers of new chapter through normal publish notification only — no spam broadcast tool unless owner adds with limits/opt-out.

### 6.7 Creator Settings tab

Pen name/handle change rules, bio/avatar/genres, public profile visibility, gift acceptance on/off, leaderboard visibility, payout/airtime details, creator terms version accepted, tax/KYC fields only if legally required, pause/suspend appeal/contact support.

---

## 7. Admin controls for all above

Filament/admin must manage:
- Coin packs, trial grant amount/on-off, gift catalogue/costs/icons, gift limits, trial-to-earned rule.
- XP point values, daily caps, reader/creator level thresholds/names/icons, 19 badges.
- Leaderboard periods, thresholds, exclusions, score recalculation, cache clear.
- Creator approval/suspension, wallet freeze, coin adjustment with reason, gift reversal, chargeback cases.
- Airtime on/off/rate/min/daily cap, redemption queue/failures/refunds, payout queue/approval.
- Revenue share %, subscription/premium settings, earnings reports, coin liability report: trial outstanding, purchased outstanding, earned redeemable outstanding, redeemed/paid totals.
- Audit log for every money/XP/level/leaderboard/creator-status change.

---

## 8. Database / API additions

Tables/models: wallets, coin_transactions, coin_packs, payments, gift_catalogue, gifts, points_ledger, levels, badges, user_badges, leaderboard_snapshots/scores, creator_profiles, creator_earnings, airtime_redemptions, payout_accounts, payout_requests, audit_logs.

API endpoints authenticated/validated/rate-limited/idempotent:
- `GET /wallet`, `GET /wallet/transactions`, `POST /wallet/topup/initialize`, Paystack webhook
- `GET /gifts/catalogue`, `POST /gifts`, `GET /gifts/sent`, `GET /gifts/received`, `GET /stories/{id}/top-gifters`
- `GET /levels/me`, `GET /badges/me`, `GET /rankings?tab=&period=`
- `POST /creator/activate`, `GET /creator/dashboard`, `GET /creator/analytics`, `GET /creator/earnings`, `GET /creator/gifts`, `POST /creator/airtime/redeem`, `GET /creator/airtime/redemptions`, `POST /creator/payout/request`, `PATCH /creator/profile`
- Admin endpoints/Filament resources for settings above.

Server enforces ownership/role/block/self-gift/balance/caps. Frontend never calculates final balance, XP, level, rank or earnings.

---

## 9. Acceptance tests — add and pass these

Signed-in mobile + desktop, real staging accounts:
1. New account gets 1,000 trial coins once; refresh/relogin does not re-grant; wallet shows trial/purchased/earned separately.
2. Gift each catalogue gift, quantity/message, trial-first deduction, creator earned credit, both ledgers, notification, dashboard gift list, top gifters.
3. Insufficient balance, self-gift, blocked gift, double-tap gift, concurrent gifts: no negative balance, no double debit/credit.
4. Paystack test top-up credits once; webhook replay does not double-credit; failed payment credits nothing.
5. Reader XP for chapter completion/streak/comment/share/gift with daily caps; level-up at thresholds; badge award; XP ledger visible in Levels page.
6. Creator XP for publish/read milestones/followers/gifts; creator level icon correct on Home card/story/profile/leaderboard.
7. Leaderboard Top Readers/Creators/Gifters/Stories week/month/all-time scores from real events, own rank pinned, opt-out respected, demo accounts excluded, empty state before threshold.
8. Become creator onboarding, dashboard overview/stories/analytics/earnings/gifts/audience/settings, draft/schedule/publish, CSV export, period filters.
9. Airtime staging fake-provider success/failure/refund/idempotency/min/cap; production off until token/admin switch; payout request/approval/failure refund if enabled.
10. Admin changes gift cost/XP/threshold/coin pack/trial/airtime settings and frontend reflects without code deploy; audit log records changes.
11. Screenshot Wallet, Gift sheet, Levels, Leaderboard, Creator Dashboard mobile 390px + desktop; fix overflow, sheet above bottom nav, no shadows/red borders/emoji icons, gold coin pill beside own profile name.

Do not report done until these are built and tested. Report exactly what was added, routes/pages, test results, and any owner-only switches still off: Paystack packs/prices, WazobiaNet token/airtime, payout, trial-to-earned funding rule.
