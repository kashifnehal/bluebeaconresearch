# 14_CHANGELOG.md — Project Evolution & Chronological History

> **📍 Doc status — live changelog as of 2026-10-15 (PHASE 162).** Full technical record: `docs/brain/14_CHANGELOG.md`. `claude/23_TODO.md` is not in this repo. PHASE 114–119 below are backfilled entries (W8-TEST-WIRING, 2026-10-05) for six commits that shipped between PHASE 112 and PHASE 113 but were never folded into either changelog tree. PHASE 120/121/122/123 are four branches merged into `main` 2026-10-06 per W7-MERGE, each renumbered from a PHASE 113 collision at merge time.

> **📍 Doc status — live changelog as of 2026-10-15 (PHASE 170).** Full technical record: `docs/brain/14_CHANGELOG.md`. `claude/23_TODO.md` is not in this repo. PHASE 114–119 below are backfilled entries (W8-TEST-WIRING, 2026-10-05) for six commits that shipped between PHASE 112 and PHASE 113 but were never folded into either changelog tree. PHASE 120/121/122/123 are four branches merged into `main` 2026-10-06 per W7-MERGE, each renumbered from a PHASE 113 collision at merge time.

**Classification: Internal — CTO Level**

---

## 2026-12-13 — merge-candidates measurement script added (TASK NODATA-CONF-F1 Part 7, `apps/backend`, `this commit`)

- New read-only `report:merge-candidates` script, diagnosing why title-overlapping signal pairs weren't merged. See `docs/brain/LIVE_TODO.md` for full detail.

## 2026-12-13 — Bank of England MPC + US PPI calendar rows added (TASK NODATA-CONF-F1 Part 6, both calendar JSON copies, `this commit`)

- 3 BoE MPC Rate Decision rows and 4 US PPI release rows, Dec 2026–Mar 2027, read off bankofengland.co.uk and bls.gov. See `docs/brain/LIVE_TODO.md` for full detail.

## 2026-12-13 — /calendar e2e check actually tests /calendar (TASK NODATA-CONF-F1 Part 5, `apps/web` e2e only, `this commit`)

- The `/calendar loads clean` Playwright check was really re-testing the homepage (unready-project redirect). Fixed via the webServer env, not `proxy.ts`; added a dedicated calendar-only assertion. See `docs/brain/LIVE_TODO.md` for full detail.

## 2026-12-13 — cot-collector error text shortened, Dec 2026 EIA calendar rows re-checked (TASK NODATA-CONF-F1 Part 4, `apps/backend` + both calendar JSON copies, `this commit`)

- Upsert-error throw now runs through `describeError()`, same fix as `eia-weekly.ts`. Dec 23/30, 2026 EIA calendar rows re-checked against eia.gov; still no exception, `timeNote` updated. See `docs/brain/LIVE_TODO.md` for full detail.

## 2026-12-12 — "Ask about this signal" availability decided server-side (TASK NODATA-CONF-F1 Part 3, `apps/web`, `this commit`)

- When `API_URL` is unset the chat route now returns `404 { available: false }` with no error log, and the event page's server component decides not to render the panel at all, instead of mounting it and letting the first client fetch fail. No env var added/renamed. See `docs/brain/LIVE_TODO.md` for full detail.

## 2026-12-12 — No raw confidence percent anywhere in the UI (TASK NODATA-CONF-F1 Part 2, `apps/web` + `apps/backend`, `this commit`, ADR 050/D54)

- Removed the visible confidence percent from the homepage card, dashboard featured card, and `SignalQuickView`'s preview drawer. Chip aria-labels (screen-reader only) and the confidence value in APIs/types unchanged. Help FAQ answer rewritten to match. See `docs/brain/LIVE_TODO.md` for full detail.

## 2026-12-12 — Backtesting Lab stops returning invented numbers, unlinked from nav (TASK NODATA-CONF-F1 Part 1, `apps/web` + `apps/backend`, `this commit`)

- Both backtesting API routes' mock-data generators are deleted; they now return `{results: [], available: false}`. The `/backtesting` page shows only "No backtest results are available yet." — never a chart, table, or number. Removed the "Backtesting Lab" link from the homepage footer, sidebar nav, and command palette. See `docs/brain/LIVE_TODO.md` for full detail.

## 2026-12-12 — Event page copy fixes, honesty cleanups, chat-panel error root-caused (TASK GOLIVE-FIX1, `apps/web`, `this commit`)

- Removed internal classifier text from the event page, renamed "Predicted"→"Assessed" and "Full Analyst Briefing"→"Full Briefing", fixed a false "server problem" message on the per-signal chat panel (a concurrent auth-token-refresh race), and corrected `/status`, `/privacy`, `/accuracy`, and a fake version label. See `docs/brain/LIVE_TODO.md` for full detail.

## 2026-12-12 — EIA weekly job reports a short database error instead of a whole HTML page (TASK BREAKER-CAL Part 3, `apps/backend`, `this commit`)

Full detail: `docs/brain/LIVE_TODO.md`.

## 2026-12-12 — Economic calendar gains USDA, NASS and EIA dates for January–March 2027 (TASK BREAKER-CAL Part 2, `apps/backend` + `apps/web`, `this commit`)

Each date was read off the official page that day. Full detail: `docs/brain/LIVE_TODO.md`.

## 2026-12-12 — Anthropic credit-balance pause now re-checks every 4 hours and logs at most once per 4 hours (TASK BREAKER-CAL Part 1, `apps/backend`, `this commit`)

Founder choice (2026-12-12), not a researched value. Restarting the Railway workers service after credit is added resumes classification at once. Full detail: `docs/brain/LIVE_TODO.md`.

## 2026-11-24 — Sunday's gate-drift report now retries once on a database timeout (TASK HEALTH-2 Part 3, `apps/backend`, `this commit`)

A weekly internal report job was timing out every few weeks, always on a Sunday at the same hour — an audit found at least 7 other scheduled jobs that can also run in that same few-minute window on the small production database, a plausible but unproven cause. No index or schedule change made (out of scope this task). The report's three database reads now retry once, 5 minutes later, specifically for a statement-timeout error (never for other error types); if the timeout persists it skips the report for that week, exactly as any failure already does today. Full technical record, including the full cron-schedule audit table: `docs/brain/14_CHANGELOG.md`.

## 2026-11-24 — CSV export added to the signal-drivers chart (TASK CAL-REFRESH-DRIVER-CSV Part 2, `apps/web`, `5fb6703`)

The per-asset signal-drivers chart on `/watchlist/[symbol]` gained an "Export chart data (CSV)" button, matching what competitors already offer — counts only (date, category, signal count), including categories the chart folds into "Other" and series the viewer has hidden in the legend. Full technical record: `docs/brain/14_CHANGELOG.md`.

## 2026-11-24 — Economic calendar extended through 2027-03-31 for FOMC/ECB/BOJ/BLS, through 2026-12-30 for EIA (TASK CAL-REFRESH-DRIVER-CSV Part 1, `apps/backend` + `apps/web`, `4d393cf`)

12 new rows read directly off each institution's own published schedule on 2026-11-24, extending the `/calendar` page and the webcal feed past their prior cutoff (EIA/USDA Dec 16 2026, FOMC/ECB/BOJ/BLS Jan 13 2027). USDA, NASS, IEA, OPEC, RBI, ONS, and ABS 2027 dates were not read this round and are not included; EIA has not published a 2027 date yet. Full technical record: `docs/brain/14_CHANGELOG.md`.

## 2026-11-24 — A confusing "[object Object]" error log now shows the real reason (TASK HEALTH-2 Part 2, `apps/web`, `this commit`)

A homepage stats query's error log printed "[object Object]" instead of a readable reason, because the database client's error shape isn't a normal `Error`. The query itself and its existing timeout were already working as designed (confirmed: it really was a timeout, not a broken query) — only the log text was unreadable. No user-visible change; the fix is a small helper that turns any thrown value into a short, readable string for logging. Full technical record: `docs/brain/14_CHANGELOG.md`.

## 2026-11-24 — Monday digest's "week ahead" section fixed: the calendar file never reached the deployed build (TASK HEALTH-2 Part 1, `apps/backend`, `this commit`)

The backend's build step only compiled `.ts` files, so the calendar data file the Monday digest reads was never actually present in the deployed image — confirmed from two real Sentry errors, both on a Monday send. This was true from the day the feature shipped; not a regression. Fixed with a build-time copy step (same pattern already used elsewhere in this repo for copying static files into a build output), and a still-missing file now degrades to "no week-ahead section" instead of ever being able to throw. Full technical record: `docs/brain/14_CHANGELOG.md`.

## 2026-11-24 — The classifier's pause after an Anthropic usage-limit error now tests itself (TASK NQW3-FILTER1 Part 10, `apps/backend`, `this commit`)

Since the 2026-11-18 Anthropic usage-limit error, the pipeline has been pausing classification and relying on real traffic to accidentally retry it. Added a deliberate, cheap check — at most once an hour while paused — that actually tests whether access has come back, and closes the pause immediately once it has, without touching the daily spend cap or any alert. Full technical record: `docs/brain/14_CHANGELOG.md`.

## 2026-11-24 — Release-coverage measurement tool (TASK NQW3-FILTER1 Part 9, `apps/backend`, `this commit`)

Before building any monitor, measured whether scheduled releases (Fed, ECB, BoJ, RBI, US CPI, EIA weekly) actually turn into a signal and how fast. Found the stored calendar data has no entries at all for the Bank of England or the US Producer Price Index — so neither can be measured yet without someone adding real sourced dates for them first. New read-only report, not run against production this task. Full technical record: `docs/brain/14_CHANGELOG.md`.

## 2026-11-24 — Credit lines added for official sources and GDELT on the event-detail Sources tab (TASK NQW3-FILTER1 Part 8, `apps/web`, `this commit`)

The Federal Reserve, EIA, ECB, Bank of Japan, and GDELT each ask to be credited when their content or data is used. The event-detail page's Sources tab now shows a small line under any source from one of those publishers, naming it and the date, and a GDELT-sourced item shows a line crediting The GDELT Project with a link. No other wording changed. Full technical record: `docs/brain/14_CHANGELOG.md`.

## 2026-11-24 — NYT Business dropped from the RSS feed list (TASK NQW3-FILTER1 Part 7, `apps/backend`, `this commit`)

The New York Times' own terms forbid using its content to train or ground AI models without written permission, and this pipeline classifies every item with one. Removed the feed; no stored history is deleted. Feed count by tier is now world 6, official 8, finance 13 (27 total, was 28). Full technical record: `docs/brain/14_CHANGELOG.md`.

## 2026-11-24 — Commodity chips can show a channel label instead of an arrow, behind a new off flag (TASK NQW3-FILTER1 Part 6, `apps/web`, `this commit`)

Web-side counterpart to the backend's new direction-channel flag. Once both backend and web flags are on and a signal carries the new channel data, a commodity chip that the model can't confidently call up or down shows a plain label (e.g. "Supply or shipping risk") instead of an arrow, everywhere a chip renders. Both flags are off; no change to anything visible today — and the backend data this depends on isn't being written to any signal yet either. Full technical record: `docs/brain/14_CHANGELOG.md`.

## 2026-11-24 — RSS exclude words no longer drop hard news on a summary-only match, behind a new off flag (TASK NQW3-FILTER1 Part 5, `apps/backend`, `this commit`)

An audit found general sports/entertainment exclude words dropping real geopolitical news whenever the word happened to appear only in the article's summary (e.g. "sports" dropped a live blog on the Iran war because the summary mentioned sports coverage elsewhere). Title matches of these same words were always correct. Added a new off-by-default setting that, once turned on, stops a summary-only match from dropping the story — title matches still always drop. Flag is off; nothing changes until turned on. Full technical record: `docs/brain/14_CHANGELOG.md`.

## 2026-11-24 — Two read-only measurement tools for the direction label (TASK NQW3-FILTER1 Part 4, `apps/backend`, `this commit`)

Built, not run against production (needs a live Anthropic key / DB env this session doesn't have): the existing classifier replay report can now also show what the new channel fields would look like when the new flag is on, and a new script reads the database only to measure whether the up/down call (and, once it exists, the shown version of it) has actually tracked real price moves, including a statistical same-day test for the two oil benchmarks together. Full technical record: `docs/brain/14_CHANGELOG.md`.

## 2026-11-24 — CLASSIFIER_DIRECTION_V3: oil direction label review, impact-channel flag added off by default (TASK NQW3-FILTER1 Part 3, `apps/backend`, `this commit`)

A production audit found the per-article "up/down" direction label carried no usable information for oil in a window where WTI fell sharply while the model still called "up" most of the time. Published research says the real direction after a geopolitical event depends on the channel (a supply/transport threat vs. a demand hit vs. OPEC supply news), not a flat guess. Added a new off-by-default flag that, when turned on, asks the classifier for that channel and only shows an up/down call when the channel and direction agree and a concrete basis is named — otherwise shows a plain channel label instead of a direction. The flag is off; nothing changes for any user yet. Full technical record: `docs/brain/14_CHANGELOG.md`.

## 2026-11-17 — RSS "future-dated item" line stopped showing as an error (TASK HEALTH-1 Part 7, `apps/backend`, `this commit`)

A near-daily feed-clock-skew notice logged more than 15 times in one morning and showed as an error in both Railway and Sentry — it was already a warn-level call, but Node routes `console.warn` to the same stream as `console.error`, which is what both platforms actually key severity off. Switched the line to `console.log` and throttled it to once per feed per hour instead of once per ~30-minute cycle. No change to the clamping behavior itself, or to the separately-reported, unrelated HTTP 403 the same feed sometimes returns. Full technical record: `docs/brain/14_CHANGELOG.md`.

## 2026-11-17 — GDELT 429s now trigger a cooldown instead of repeating the same failure every 30 minutes (TASK HEALTH-1 Part 6, `apps/backend`, `this commit`)

Nearly every 30-minute cycle was hitting the same shared-IP rate-limit block and failing the same way, tripping the collector-health alert. GDELT now backs off for a cooldown window (default 90 minutes, an engineering choice — the real GDELT limit is undocumented) after a final 429, and a `Retry-After` response header is honoured (capped at 2 minutes) for the one retry already in place. A cooldown skip deliberately counts as neither a success nor a failure for the health-alert counter, so it can't look like either a recovery or a worsening outage. Full technical record: `docs/brain/14_CHANGELOG.md`.

## 2026-11-17 — rss_drop_samples duplicate-key log spam fixed (TASK HEALTH-1 Part 5, `apps/backend`, `this commit`)

480 duplicate-key error log lines in 14 hours (87% of all database errors in that window) were a diagnostic drop-sample store inserting first and only checking for a conflict after the fact — normal for any repeated headline. Rewritten to check first (one batched select) and only insert what's actually new, with no schema change. Full technical record and the read-only `raw_events` insert audit: `docs/brain/14_CHANGELOG.md`.

## 2026-11-17 — Homepage signal-count query now genuinely times out, not just the page render (TASK HEALTH-1 Part 4, `apps/web`, `this commit`)

The homepage already stopped *waiting* on a stalled database (shipped 2026-11-16), but the underlying query itself kept running in the background with no cancellation — consistent with "Task timed out after 300 seconds" errors continuing to appear afterward. The one query behind the shared `total-signal-count` cache now actually cancels itself at 4 seconds via the Supabase client's own abort-signal support, with a clear log line distinguishing a timeout from any other failure. A real finding along the way: the browser-standard timeout API used here has an internal timer that doesn't keep a bare script process alive on its own, which the new regression test accounts for directly. Full technical record and the read-only audit of every other database call on the homepage's render path: `docs/brain/14_CHANGELOG.md`.

## 2026-11-17 — Signal-count client no longer falls back to the anon key (TASK HEALTH-1 Part 3, `apps/web`, `this commit`)

The homepage/how-it-works signal-count client fell back to the public anon key when the service-role key was missing — which, because the anon key is always set in production, meant that "not configured" state could never actually fire; it silently read an RLS-hidden count of 0 instead. Also explains the Vercel-error-title evidence: `NEXT_PUBLIC_*` env vars get inlined into the compiled bundle, so the fallback's resolved value could appear as a literal in a minified stack even though no key was ever hardcoded in source. Removed the fallback; a missing key now correctly hides the stat and logs once. New repo-wide guard test blocks any future hardcoded JWT literal. Full technical record: `docs/brain/14_CHANGELOG.md`.

## 2026-11-17 — /vendor/maplibre/[file] route removed; its files now ship as static public/ assets (TASK HEALTH-1 Part 2, `apps/web`, `this commit`)

The map worker/shared-chunk route 404'd in production ("Cannot find module") because Next 16's default Turbopack build never traces the dynamic `require.resolve()` it used into the deployed function. Replaced with a predev/prebuild script that copies the two files into `public/vendor/maplibre/` as plain static assets — no server function, no tracing, same URLs and same basemap/attribution. Full technical record and the proof that `outputFileTracingIncludes` doesn't fix this on Turbopack: `docs/brain/14_CHANGELOG.md`.

## 2026-11-17 — Event page HTTP 500 fixed: NewsAPI's own source object was rendered as a JSX child (TASK HEALTH-1 Part 1, `apps/web`, `this commit`)

Production crash (4 Sentry events, React error #31 "Objects are not valid as a React child") traced to `7141b32` (2026-11-09): the event page's source list treated `raw_data.source` as always a plain string, but NewsAPI-sourced rows store it as their own `{id, url, name, country}` object, which then got rendered directly as the outlet name. Fixed by normalizing it to a string at the data layer (`sourceLabelFrom()` in `event-sources.ts`) instead of at each render site. Full technical record, crash line, and rendered-test list: `docs/brain/14_CHANGELOG.md`.

## 2026-11-17 — TASK NQ-3 complete: e2e checks added, leftover test fixed (TASK NQ-3 Part 4, `apps/web`, `this commit`)

`e2e/public-pages.spec.ts` gained checks that `/accuracy`/`/how-it-works` carry none of the 5 banned performance-claim phrases and `/accuracy` shows no `%`. Running the full test chain (not just the targeted files run during earlier parts) found one leftover: a help-page test still asserted the exact scoring sentence Part 2 removed — fixed, and this is the same leftover TASK W7 Part 2 below independently flagged, out of its own scope. Full verification clean, re-run after rebasing onto W7/NQ-4/NQ-5: web `tsc`/test (912 ✔)/`next build`/`test:e2e` (7 ✔); backend `tsc`/test (730 ✔). TASK NQ-3 (Parts 1-4) is complete — no page or help answer promises a performance figure the site no longer shows. Full technical record: `docs/brain/14_CHANGELOG.md`.

## 2026-11-17 — /map load-sequence report: two independent /api/signals calls, not one serial chain (TASK W7 Part 3, `apps/web`, report only, `this commit`)

Report, no code change. `/map`'s "0 of 0" then a late jump to "436 of 495" is two separate `GET /api/signals` requests that don't chain to each other: the page's own 500-row fetch fires immediately on mount; a second, 20-row request only fires once auth resolves. The 500-row one dominates and is what's slow — close enough to the client's 20s timeout to risk failing outright, not just loading slowly, which lines up with Part 2's region-latency finding at a larger scale. Full table: `docs/brain/14_CHANGELOG.md`, `docs/brain/LIVE_TODO.md`.

## 2026-11-17 — apps/web function region set to hnd1 for measurement (TASK W7 Part 2, `apps/web`, `this commit`)

Event-page server time ran 2.9-6.8 s per request (2026-11-17) with functions on Vercel's default `iad1` region while the database sits in `ap-northeast-1`. `apps/web/vercel.json` now also declares `"regions": ["hnd1"]` (Tokyo) — the only `vercel.json` in the repo, no per-route config added. Not a kept decision yet — the founder will measure before/after on the live site and keep or revert separately. Full technical record (including the route-by-route list of every backend-calling `apps/web` endpoint affected either way): `docs/brain/14_CHANGELOG.md`.

## 2026-11-17 — Second /api/telegram/status call on a signed-in dashboard load fixed (TASK W7 Part 1, `apps/web`, `this commit`)

A 2026-11-17 live browser load found `/api/telegram/status` called twice, 856 ms apart, on an otherwise-1x dashboard route — the duplicate the W6 Part 4 investigation below looked for but didn't reproduce. Root cause: a later auth event for the same already-signed-in user (e.g. a token refresh) hands `AuthProvider` a **new** `user` object for the same id; `NotificationConnectPrompt.tsx`'s eligibility effect depended on that object, so it re-ran and refetched. Fix: the effect now depends on `user?.id` instead. New rendered tests cover both the same-id (no refetch) and different-id (refetch) cases. Checked: web `tsc --noEmit` exit 0; `pnpm --filter web test` 911 passed, 0 failed; `next build` exit 0. Full technical record: `docs/brain/14_CHANGELOG.md`.

## 2026-11-17 — Repo-wide wording guard extended for the removed accuracy-claim phrases (TASK NQ-3 Part 3, `apps/web`, `this commit`)

The repo-wide wording guard (`app/surface-wording.guard.test.ts`) now also fails if "how often our calls matched", "not flattering", "counts as a miss", "not enough history yet", or "Accuracy page" appears outside a test file. Two narrow exceptions added for legitimate uses: a corrections-log historical quote, and an unrelated chart empty-state that happens to say "not enough history yet". Full technical record: `docs/brain/14_CHANGELOG.md`.

## 2026-11-17 — Help/FAQ copy no longer describes the removed accuracy scoring rule (TASK NQ-3 Part 2, `apps/web` + `apps/backend/src/lib/search-catalog.ts`, `this commit`)

The Help FAQ's "not enough history yet" question (implying a per-asset history table that no longer exists) reworded to "When does BBR publish performance statistics?" — answer unchanged. The "How is the Accuracy page calculated?" item, which explained the removed 0.5%-move/"counts as a miss" scoring rule, removed entirely. `search-catalog.ts` mirrored both changes. Full technical record: `docs/brain/14_CHANGELOG.md`.

## 2026-11-17 — How-it-works claim no longer promises a performance figure the site no longer shows (TASK NQ-3 Part 1, `apps/web`, `this commit`)

`how-it-works/page.tsx`'s claim/proof pair still said BBR publishes how often calls matched later price moves and pointed to the Accuracy page "including when the number is not flattering" — but the TASK NQ-2 rebuild of `/accuracy` shows no figures at all. New text states the publication standard (sample/period/thresholds/baseline, pre-declared test) and points to the Method page instead. `page.test.tsx` updated. Full technical record: `docs/brain/14_CHANGELOG.md`.

## 2026-11-17 — Database-outage hardening: safe error text, probe history, auto-restart watchdog, price outbox (TASK BE-DB-RES1, `apps/backend`, `7f518b3`/`8a19fec`/`15712db`/`1fc4591`)

After a 2026-11-14/16 outage left the database unreachable ~36 of 47 hours with unreadable failure text and no automatic recovery: thrown-value log/email text is now always a short readable line (never `[object Object]` or raw HTML); every database probe is kept in a Redis history with a new admin summary route (`GET /v1/admin/db-probe-history`); an opt-in watchdog can request a Supabase project restart after 6 consecutive failures, gated by a cooldown and a daily cap — off by default, no env var set anywhere yet; a failed price-sync insert is now queued and replayed on the next good run instead of dropped. Full technical record: `docs/brain/14_CHANGELOG.md`.

## 2026-11-17 — Dashboard duplicate-API-call report: not reproducible in a single rendered mount (TASK W6 Part 4, `apps/web`, `this commit`)

A browser report of duplicate calls to `/api/telegram/status`/`/api/signals`/`/api/alerts/recent`/`/api/signals/source-stats` on one `/dashboard` load (roughly 4x/2x/2x/2x) did not reproduce. New `app/(dashboard)/layout.duplicate-fetches.render.test.tsx` mounts the real Sidebar/TopBar/NotificationConnectPrompt/MobileTabBar/DashboardPage tree with a counting fetch mock: measured exactly 1 call per route. The components that could have doubled it (`TelegramConnect`, gated behind a closed-by-default modal; `AuthProvider`'s own guard against gotrue-js's redundant `INITIAL_SESSION` event) already prevent it structurally; the likely remaining explanation is `next dev`'s React Strict Mode/Fast Refresh behavior, dev-only. No fix applied since none was proven needed; the test stays as a regression guard. Checked: web `tsc --noEmit` exit 0; `pnpm --filter web test` 909 passed, 0 failed; `next build` exit 0. Full technical record: `docs/brain/14_CHANGELOG.md`.

## 2026-11-17 — Market-impact method note no longer repeats once per asset (TASK W6 Part 3, tracker row I-10, `apps/web`, `this commit`)

The method-note sentence ("Method: N tracked BBR signals that listed `<asset>`...") rendered once per affected asset inside `MarketImpactAssessment.tsx`; a multi-asset signal repeated it. It now renders once for the whole block, inside the first qualifying asset's own chart toggle — same sentence text, nothing reworded. New rendered test: 3 assets, sentence appears exactly once. Checked: web `tsc --noEmit` exit 0; `pnpm --filter web test` 908 passed, 0 failed; `next build` exit 0. Full technical record: `docs/brain/14_CHANGELOG.md`.

## 2026-11-17 — Every other live Anthropic call site now behind the credit-balance breaker (TASK W6 Part 2, `apps/backend`, `this commit`)

Closes the gap TASK W5 Part 3 flagged: 5 `messages.create` call sites besides `generateAnalysis()` weren't behind the breaker. `classifyChatRelevance()`, `chatAboutSignal()`, `answerSearchAssist()` (all user-triggered chat/search-assist) and `lib/gate-shadow.ts`'s `runGateShadow()` (background, fire-and-forget off `classifyEvent()`) now check it before their live call; each returns its own already-existing no-client fallback value while open (`"relevant"`, the exact "AI chat is temporarily unavailable..." text, `"NO_ANSWER"`, a silent return) — no new wording, no vendor error text. `scripts/replay-gate.ts` is manual tooling, not touched. Checked: backend `tsc --noEmit` exit 0; full backend test chain 665 ✔, 0 ✖ (4 new breaker tests). Full technical record: `docs/brain/14_CHANGELOG.md`.

## 2026-11-17 — Assessments pages and sitemap no longer wait on a stalled database (TASK W6 Part 1, `apps/web`, `this commit`)

An earlier task reported (not proven) that a build hit an `/assessments` static-export timeout against Supabase. `lib/public-assessments.ts`'s `getPublishedAssessments` now bounds its own read to 4 s (`withTimeoutOrFallback`); `app/assessments/page.tsx`, `app/sitemap.ts`, and `app/assessments/[slug]/page.tsx` each also bound their own call the same way. A stalled read gives the assessments list page and the sitemap an empty result, never a build error; for a single slug it renders a new plain not-available state (reusing the list page's existing empty-state text) instead of `notFound()`, so a timeout is never indexed as a permanent 404 — a genuinely missing/draft slug still 404s. Checked: `tsc --noEmit` exit 0; web `pnpm test` 907 passed, 0 failed; `next build` exit 0. Not checked: the live `/assessments` pages under a real database stall. Full technical record: `docs/brain/14_CHANGELOG.md`.

## 2026-11-16 — Homepage no longer waits on a stalled database (`apps/web`)

`apps/web/app/page.tsx` read the database three ways on every request (latest signal, signal count, published assessments) with no time limit. On 2026-11-16 the Supabase host stopped answering (Vercel runtime logs: Cloudflare 522 from the Supabase host, `/` still revalidating the signal count) and the public homepage waited with it; a browser load did not finish in 50 s. New `lib/with-timeout.ts` (`withTimeoutOrFallback`, 4 s per read, a BBR working value with no published source) returns the fallback (no latest signal, last good in-process count or none, no assessments) so the page renders without those blocks. Checked: `tsc --noEmit` exit 0; web `pnpm test` 898 passed, 0 failed (new `lib/with-timeout.test.ts`: 5 cases); `next build` exit 0. Not checked: the live homepage under a real database stall.

## 2026-11-15 — Country search in the map Locations panel already exists (TASK W4 Part 6, `this commit`)

`apps/web`, read-only. Asked whether the map's Locations panel has a country search box: it already does, built on an earlier task. No code built. Full detail: `docs/brain/14_CHANGELOG.md`, `docs/brain/LIVE_TODO.md`.

## 2026-11-15 — Event-page source-link report, no reproducible bug found (TASK W4 Part 5, `bced15f`)

`apps/web`, read-only. Investigated a report that an event page showed the outlet name without a clickable link. Both render sites already link out when the source has a stored URL; the one flagged event does have a stored URL today, so the gap wasn't reproducible. No code changed. Full detail: `docs/brain/14_CHANGELOG.md`, `docs/brain/LIVE_TODO.md`.

## 2026-11-15 — No performance percentage on the public surface (TASK NQ-2, `fee7543`/`715b4ea`/`5d100f4`/`ffe732e`/`be8aaa4`)

`apps/web` + `apps/backend/src/lib/search-catalog.ts`. `/accuracy` rebuilt as a static page: no fetch, no horizon/by-asset table, no percentage anywhere — states what BBR records per item and the publication standard, links to `/how-it-works`/`/corrections`. Homepage track-record section and nav/footer/`how-it-works` links to `/accuracy` relabeled "Method" (was "Accuracy"/"See the accuracy record"). `help-faq.ts`/`search-catalog.ts` FAQ answers no longer describe the removed tables or claim the page shows horizons. `/watchlist`'s "Market Signal Forecast" card relabeled "Events for this asset" (closes the TASK W3 Part 4 (c) leftover below — kept rather than removed to avoid a lopsided 2-up grid). New `app/surface-wording.guard.test.ts` fails the test chain if 5 removed phrases reappear outside test files; this part also removed the now-dead `ACCURACY_LOAD_ERROR` export, fixing the gap the TASK W4 Part 1 entry below flagged as pre-existing/out-of-scope. New decision recorded in `10_DECISIONS.md`: "No performance percentage on the public surface." Web+backend `tsc`/test/`next build` all exit 0 (web 884 ✔ after merging TASK W4's additions, backend 653 ✔). Not browser-verified. Full detail: `docs/brain/14_CHANGELOG.md`, `docs/brain/08_CURRENT_STATUS.md`.

## 2026-11-15 — Fabricated live-looking status/number strings removed from the UI (TASK W4 Part 4, `this commit`)

`apps/web` only. Removed decorative "system status" strings (fake node IDs, fake latency/uptime/socket numbers, a fake encryption/session chrome) from the onboarding page, the login and signup pages, settings, and the sidebar — each was a made-up value with no real data behind it, flagged as a gap in an earlier task and closed here. No real content (the live TIMESTAMP clock, the real Help link, etc.) was touched. Full detail: `docs/brain/14_CHANGELOG.md`, `docs/brain/08_CURRENT_STATUS.md`.

## 2026-11-15 — Credit-balance breaker follows the real "regain access on" date (TASK W4 Part 3, `10c0ef4`)

`apps/backend` only. A fixed 30-minute breaker pause (TASK W3 Part 1) meant hitting the live Anthropic API every ~30 minutes for 17 days straight against a dated usage-limit error ("You will regain access on 2026-12-01..."). The breaker now parses that date and opens until it, capped at a 6-hour re-check window so an early-raised limit is still noticed; an undated "credit balance is too low" message keeps the original 30-minute pause. Gap found, not fixed: `generateAnalysis()` (briefing generation) doesn't check the breaker before its own live call. Full detail: `docs/brain/14_CHANGELOG.md`, `docs/brain/08_CURRENT_STATUS.md`.

## 2026-11-15 — Playwright added for apps/web public-page smoke checks (TASK W4 Part 2, `b2565b5`)

`apps/web` only — first Playwright setup in this repo. New `@playwright/test` dev dependency (apps/web only), `playwright.config.ts`, and `e2e/public-pages.spec.ts` covering four public pages (no sign-in) for a clean load, zero console errors, zero 401s, and no leaked file path or raw HTTP status code in the rendered text. New `test:e2e` script, deliberately outside `pnpm test` and the Vercel build. Full detail: `docs/brain/14_CHANGELOG.md`, `docs/brain/08_CURRENT_STATUS.md`.

## 2026-11-15 — Single site origin for Supabase auth redirects (TASK W4 Part 1, `95bac27`)

`apps/web` only. Auth `redirectTo`/`emailRedirectTo` URLs were built three different, inconsistent ways across the login, signup, and forgot-password pages — one of them (`forgot-password`) used an env-var fallback that never actually tracked the real host, so a preview deploy's password-reset link could point at production instead of itself. New `lib/site-origin.ts` is now the single helper all three pages call: the two production hostnames resolve to the canonical `https://www.bluebeaconresearch.com`, every other host (localhost, Vercel previews) is unchanged. No Supabase dashboard setting touched. Full detail: `docs/brain/14_CHANGELOG.md`, `docs/brain/08_CURRENT_STATUS.md`.

## 2026-11-14 — Anonymous /api/events call skipped; one hydration mismatch fixed (TASK W3 Part 4, `this commit`)

`apps/web` only. `FirstTouchLogger.tsx` no longer POSTs `/api/events` while signed out (it 401ed every time). One confirmed cause of React error #418 on signed-in pages — `/onboarding`'s decorative TIMESTAMP line computing `new Date()` directly in render with no mount-gate — fixed with `suppressHydrationWarning`; everything else the grep turned up was either a Server Component (never hydrated) or gated behind query data with no SSR prefetch, so not a real mismatch. `/watchlist`'s "Market Signal Forecast" placeholder location reported, not changed. Full detail: `docs/brain/14_CHANGELOG.md`, `docs/brain/08_CURRENT_STATUS.md`.

## 2026-11-14 — /accuracy by-asset footnote fixed (TASK W3 Part 3, `this commit`)

`apps/web` only. The footnote under `/accuracy`'s by-asset table had a typo and described a placeholder string the page no longer shows. Replaced with "Assets with too few scored calls at the 48-hour horizon show a short note instead of counts." Full detail: `docs/brain/14_CHANGELOG.md`, `docs/brain/08_CURRENT_STATUS.md`.

## 2026-11-14 — Outcome-tracker upsert safe on a missing price-offset column (TASK W3 Part 2, `this commit`)

`apps/backend` only. The outcome-tracker worker writes four price-offset columns on `signal_outcomes` that an earlier migration (TASK W-ACCURACY, 2026-11-09) added but that is still unapplied on some environments, so every row in its upsert failed there. It now retries once with those four fields stripped specifically on a "column not found" error, logging one warning rather than failing every row outright. No migration applied by this fix. Full detail: `docs/brain/14_CHANGELOG.md`, `docs/brain/08_CURRENT_STATUS.md`.

## 2026-11-14 — Credit-balance retry storm stopped with a circuit breaker (TASK W3 Part 1, `this commit`)

`apps/backend` only. A credit-balance error from Anthropic (3,847 failed `classifyEvent()` calls in 39 hours, evidence 2026-11-11) was being treated as a one-off bad request, so every event in every batch kept re-hitting the live API and failing again. A new in-process circuit breaker pauses live classification for 30 minutes (arbitrary, not researched) after the first such failure, logging one health event for the pause start and one for the resume, not one per skipped call. Existing alert emails unchanged. Full detail: `docs/brain/14_CHANGELOG.md`, `docs/brain/08_CURRENT_STATUS.md`.

## 2026-11-09 — Database/function waste cut on the signals feed, polling, and anonymous events (TASK W2-DB)

`apps/web` only. `/api/signals` now selects an explicit column list instead of `"*"`, and only requests an exact row count where one is actually needed (display total or a real widen-or-stop decision) instead of on every call. Dashboard/watchlist/alerts/notification polling now pauses while a browser tab is hidden and stops entirely for a signed-out visitor. Usage-event logging (`logUsageEvent`) and the calendar page's market-impact fetch no longer call their APIs when signed out (those routes 401 without a session). A companion read-only table audits nine similar `apps/backend` query sites — no backend files changed. Rebased onto the concurrent TASK W2-AUTH commits below (`AuthProvider.tsx` picked up both sets of changes). Web tsc 0, web test 0 ✖, next build 0. Full detail: `docs/brain/14_CHANGELOG.md`, `docs/brain/LIVE_TODO.md`, `docs/brain/05_API.md`.

## 2026-11-09 — Profile-fetch retry fix + Auth-outage handling, Parts 3-4, TASK W2-AUTH

`apps/web` only, `this commit`. Fixed a profile-fetch retry bug in `AuthProvider.tsx` (a failed fetch used to leave its dedup ref set and never retry; now retries up to 3 times with a fixed backoff). Added outage handling: a 5xx/HTML `getSession()` failure retries once, with no vendor/code text on screen and no session cleared — matches the 2026-11-09 incident (a 504, and separately a Cloudflare 522 + `AuthUnknownError`). GAP: the outage's root cause is not fixed. Web tsc 0, web test 857 ✔ 0 ✖ (after rebasing onto TASK W2-COPY Parts 1-3), next build 0. Not verified in a browser. Full detail: `docs/brain/14_CHANGELOG.md`, `docs/brain/LIVE_TODO.md`.

## 2026-11-09 — Auth consolidation finished, Parts 1-2, TASK W2-AUTH

`apps/web` only, `6152782`. Finishes TASK W-AUTH's auth consolidation. `<AuthProvider>` moved to the root (`app/providers.tsx`, mounted once for every route). Six more client-side `supabase.auth.getUser()` calls replaced with the shared context user (`EventDetailClient.tsx`, `alerts/page.tsx`, `settings/page.tsx`, `onboarding/page.tsx`, `DiscordConnect.tsx`, `FeedbackForm.tsx`). `lib/profile.ts`'s `fetchMyProfile()` keeps its own `getUser()` for its three post-sign-in callers, which need an Auth-server-verified check. Web tsc 0, web test 857 ✔ 0 ✖ (rebased onto TASK W2-COPY Parts 1-3 below, unrelated files), next build 0. Not verified in a browser. Full detail: `docs/brain/14_CHANGELOG.md`, `docs/brain/LIVE_TODO.md`.

## 2026-11-09 — Accuracy page: plain not-enough-data sentence for a below-floor asset, TASK W2-COPY Part 1

`apps/web` only. The by-asset table's "NOT ENOUGH HISTORY YET (MIN 20)" label is now the plain sentence "There are not enough checked assessments yet to show a result for this group." with no number shown. The Help/FAQ answer describing this label was updated to match (kept "min 20" as background explanation of the threshold only, not a quote of on-page text). New rendered test added. Web tsc 0, web test 848 ✔, next build 0. Not Playwright-checked (not installed in this repo). Full detail: `docs/brain/14_CHANGELOG.md`.

## 2026-11-09 — Accuracy page: baseline and up-call right-share say which rows each counts, TASK W2-COPY Part 2

`apps/web` only; backend logic read, not changed. The "Up right" / "Market rose (baseline)" comparison on `/accuracy` does not use the same rows: the baseline counts every scored window at that horizon regardless of what was called, while "Up right" counts only the windows called up. Both treat a flat move (under 0.5%) the same unfavorable way. A new plain line now says this under the comparison, shown only when the comparison itself renders. Web tsc 0, web test 848 ✔, next build 0. Not Playwright-checked. Full detail: `docs/brain/14_CHANGELOG.md`.

## 2026-11-09 — Calendar footer quotes the oldest row's check date, not today's, TASK W2-COPY Part 3

`apps/web` only. The `/calendar` footer used to quote the data file's own last-edited date (effectively today), which could say "last checked on November 9" while rows on the page showed older dates — a contradiction. It now quotes the oldest per-row check date across the list instead, via a new `CalendarSourcingFooter` component, so the footer can never claim a fresher check than any row shown. New rendered test covers two rows with different dates. Web tsc 0, web test 848 ✔, next build 0. Not Playwright-checked. Full detail: `docs/brain/14_CHANGELOG.md`.

## 2026-11-09 — Event page renders the signal row in the first HTML

`apps/web` only, `7141b32`. `/events/[id]` renders the title, summary, clocks, and the earliest outlet in the first HTML. Heavier sections stream from the existing event API handler. Side calls start on idle. `SERVER_TIMING=true` adds `signal_row` and `stream_rest`. Web tsc 0, web test 846 ✔, next build 0. Not verified in a browser. Full detail: `docs/brain/14_CHANGELOG.md`, `docs/brain/LIVE_TODO.md`.

## 2026-11-09 — Honest accuracy page + outcome price offsets, TASK W-ACCURACY

`apps/backend` + `apps/web` + one migration. Nullable price timestamp/offset columns on `signal_outcomes` (written, not applied). Outcome tracker stores them on new rows. Read-only accuracy-audit script added (not run on production). `/accuracy` drops hit-rate headlines and shows scored/flat-share/right-wrong counts plus the market-rose baseline. Event detail shows this signal's own later move beside the call once the outcome exists. Playwright against local `next start` confirmed the baseline column and no `%` headline. Full detail: `docs/brain/14_CHANGELOG.md`, `docs/brain/LIVE_TODO.md`.

## 2026-11-09 — Calendar fixed for Sundays, one data source, schedule status, fewer repeated stats, TASK W-CALENDAR

`apps/web` + `apps/backend`. On Sunday the calendar had shown last week's events under "This Week" — the week-boundary math is now a small tested function instead of untested inline code. The two copies of the calendar's data file are now one source of truth (`apps/backend`) plus an auto-generated copy, checked by a new test that fails if they ever drift. Every event now carries a real status (confirmed/tentative/unpublished/cancelled) and the date it was last checked, shown on the page. 6 new rows were added, each with a real official source link (UK ONS, Australia ABS, India RBI, IEA x2, OPEC+); China's monthly release could not be verified from this environment, so no row was added for it. The old OPEC+ Nov 1 row is now marked confirmed since its official page loads again. The same historical-pattern numbers that used to repeat on every row of a given type now show once per type. Web tsc 0, web test 806 ✔, next build 0; the backend's own calendar test passes standalone but could not run inside the full backend test chain because an unrelated pre-existing test earlier in that chain fails on a database-permissions error in this environment. Not verified in a browser — Playwright is not installed in this repo. Full detail: `docs/brain/14_CHANGELOG.md`, `docs/brain/LIVE_TODO.md`.
## 2026-11-09 — Search window/count agreement and empty copy

`apps/web` only. Relevance search keeps `total` on the same default window as the rows and may include `olderMatches`. Command palette empty copy is "No matches. Try fewer words."; older matches can widen the window; assist `no_confident_answer` adds no error text. Full detail: `docs/brain/14_CHANGELOG.md`, `docs/brain/LIVE_TODO.md`.

## 2026-11-09 — Same-point map clusters open a list

`apps/web` only. A cluster whose points share one coordinate opens a list of title, severity, and time, and does not zoom. The sidebar still lists those signals. Spread-out clusters still zoom. Full detail: `docs/brain/14_CHANGELOG.md`, `docs/brain/LIVE_TODO.md`.
## 2026-11-09 — Map loading chip and the /map hydration mismatch

`apps/web` only. The `/map` hydration mismatch was the feed loading flag differing between the server render and the client's first paint. Both sides now stay on loading until the first payload. A "Loading events" chip and a dimmed map show until then. No placeholder dots. Full detail: `docs/brain/14_CHANGELOG.md`, `docs/brain/LIVE_TODO.md`.

## 2026-11-09 — MapLibre worker and CSS load from the installed package

`apps/web` only. The map and the event-location map no longer request MapLibre's worker or CSS from unpkg. The worker is served from the installed package at `/vendor/maplibre/maplibre-gl-worker.mjs`. Basemap URL and attribution unchanged. Full detail: `docs/brain/14_CHANGELOG.md`, `docs/brain/LIVE_TODO.md`.
## 2026-11-09 — One shared auth check per dashboard page load, TASK W-AUTH

`apps/web` only, `68b92ea`. Supabase auth logs had shown 399 `/auth/v1/user` calls in 24 hours. A new `AuthProvider` calls `getSession()` once and loads the profile row once per dashboard page load, replacing five separate client-side `getUser()` calls. `getUser()` stays server-side only. The sign-in button stays in a full-screen "Signing you in..." state through the redirect, and the OAuth callback now defers its signup/session-bookkeeping instrumentation past the redirect. A missing code or a failed exchange both show a fixed message instead of the vendor's own error text. Fixed two existing tests that broke because they rendered a watchlist/dashboard component without the new provider in place. Not verified: no live browser pass, no live Supabase auth-log check. Full detail: `docs/brain/14_CHANGELOG.md`, `docs/brain/LIVE_TODO.md`.

## 2026-11-09 — Explicit `private, no-store` on the three auth-gated API routes

`apps/web` only. `GET /api/signals`, `GET /api/alerts/recent`, and `GET /api/signals/source-stats` all read the requester's own session and return a different response depending on it (empty/narrowed feed, user-scoped rows, or a 401), so none can carry a shared/public cache header. Each route's `GET` export is now a thin wrapper that sets `Cache-Control: private, no-store` on every response. `GET /api/calendar/values`/`feed` and `GET /api/prices` were checked and are unchanged — already correctly public. Web tsc 0, web test 779 ✔, next build 0. Verified live with `next start` for the changed routes; `/api/prices` and `/api/calendar/values` stalled against the real Supabase project partway through the same run (pre-existing, not from this change — see `docs/brain/14_CHANGELOG.md`). Full detail: `docs/brain/14_CHANGELOG.md`, `docs/brain/LIVE_TODO.md`.

## 2026-11-09 — Shared, cross-instance cache for the public signal-count queries

`apps/web` only. `pg_stat_statements` showed one query (`select id from signals`, exact count, no filter) running 9,422 times for 2,181s total, by far the largest load — the homepage and how-it-works pages each ran it, unfiltered, on every request. New `lib/signal-count-cache.ts` wraps it in Next's `unstable_cache` (revalidate 600s, tag `signal-count`), shared by both pages, so one Postgres read covers every serverless instance for up to 10 minutes instead of each instance querying on every request. A query error or an unusable 0/null count is never cached. Neither page's rendered output changed. Web `tsc` 0, web test 775 ✔, `next build` 0. Full detail: `docs/brain/14_CHANGELOG.md`, `docs/brain/LIVE_TODO.md`.

## 2026-11-08 — Weekly send tool, sending off

`apps/backend` plus one migration, `0604027`, `4823f82`, `2fad5b1`, `b6537a1`. A command can build The Beacon Weekly for confirmed subscribers. It dry-runs unless several switches are set, and it writes `public.weekly_send_log` only when it actually tries to send. That migration is written, not applied. Nothing was sent. The Railway deploy was not checked. Full detail: `docs/brain/14_CHANGELOG.md`, `docs/brain/LIVE_TODO.md`.

2026-11-08 — Public pages `/research-standard` and `/corrections` (`2002140`, `a3f866f`, `4e2887a`, `3d4faa8`, `ca54a87`). Eight written checks, one logged accuracy-caption correction, published-assessment corrections shown as none. Not verified: the live pages. Full detail: `docs/brain/14_CHANGELOG.md`, `docs/brain/LIVE_TODO.md`.

2026-11-08 — How It Works, the homepage accuracy link, and the help scoring sentence now describe the later price move, including a weak result (`d44812a`, `ba1d33a`, `300cb39`, `81b8f3c`, `602e775`). Not verified: live pages and the Railway deploy.

## 2026-11-08 — Accuracy wording matches the flat-move rule

`apps/backend` and `apps/web`, `f12c123`, `7f75e55`, `7c46fb5`, `faeeed5`. The accuracy response now includes the 0.5% flat-move threshold the scorer already uses. The public page explains that rule from the API value, and a response without checkpoint rows still shows the 48-hour overall figures. Homepage and help text describe all four horizons. PostHog, after a visitor accepts, does not record sessions or autocapture. Railway deploy and the live pages were not opened. Full detail: `docs/brain/14_CHANGELOG.md`, `docs/brain/LIVE_TODO.md`.

## 2026-11-07 — Analytics stays off until the visitor accepts

`apps/web` only, `33bce9b`, `45deef4`, `f80b8e8`. Analytics does not run until a visitor accepts. The tool is PostHog, described on the privacy page as hosted in the EU region. It counts page visits and sign-up steps, and it is off until that choice. Cookie settings in the footer changes the choice. No live event was seen; the key is not set yet. Full detail: `docs/brain/14_CHANGELOG.md`, `docs/brain/LIVE_TODO.md`.

## 2026-11-07 — Accuracy page shows every stored horizon

`apps/web` + `apps/backend`, `1010e80`. The public accuracy page listed one unnamed 48-hour hit rate. It now shows 1 hour, 4 hours, 24 hours, and 48 hours, with the number scored and separate up and down rates. Below 20 scored calls the percentage is withheld. Volatile and neutral calls stay out of the rate. No live page was opened. Full detail: `docs/brain/14_CHANGELOG.md`, `docs/brain/LIVE_TODO.md`.

## 2026-11-04 — Webcal subscribe feed for the Week Ahead calendar (TASK WEB-FEED1)

`apps/web` only. The Week Ahead calendar's "Export to Calendar" button only ever produced a one-time, point-in-time `.ics` download. It now also offers a live subscribe link (`webcal://`) next to that button, so a reader's own Google/Apple/Outlook calendar keeps pulling the same 39 events on its own refresh schedule instead of going stale the moment new events are added. Served from a new public, no-auth, no-database route; never includes forecast/previous/actual values, since none exist yet. The existing one-time download is unchanged. Full detail: `docs/brain/14_CHANGELOG.md`, `docs/brain/LIVE_TODO.md`.

## 2026-11-03 — Public assessment pages with stable URLs and share cards (TASK WEB-M1)

`apps/web` plus one migration. A logged-out reader can now open a finished BBR assessment at a stable `/assessments/[slug]` URL, and a link to it produces a correct share card. The page shows what happened, market exposure and mechanism, evidence, what's uncertain, what to watch, and sources — then a fixed disclaimer line and a CTA to request a walkthrough, set markets, or subscribe (all carrying campaign tracking). `/assessments` lists published items and tells search engines not to index the page while there are none. Assessment text is BBR-written only — never a copied news article, per the feed's non-commercial licence. The new table and its migration are written, not applied; no row exists yet, so nothing is live to share. Full detail: `docs/brain/14_CHANGELOG.md`, `docs/brain/LIVE_TODO.md`.

## 2026-11-03 — Public newsletter sign-up + walkthrough/professional-access lead intake (TASK WEB-M2)

`apps/web` plus one migration. New public, no-auth lead-capture surface for the marketing site: a newsletter sign-up (`/subscribe`, confirm/unsubscribe by email link) and a walkthrough/professional-access request form (`/walkthrough`). Both write to new service-only tables (`newsletter_subscribers`, `lead_requests`) guarded by a honeypot field, a minimum fill-time check, and a 3-rows-per-24h per-email DB rate limit; mail goes out through the existing Resend sender. The migration (`20261103120000_lead_intake.sql`) is written, not applied — every route degrades to a safe unavailable response until a founder applies it. No homepage placement yet (a separate follow-up task). Full detail: `docs/brain/14_CHANGELOG.md`, `docs/brain/LIVE_TODO.md`.

## 2026-11-03 — Email layout rebuild + weekly generator (TASK BE-M6)

`apps/backend` only, four parts: `e65d90d`, `68fb0a9`, `c6823a7`, `2735bd3`. `EmailService.send()` gained optional `headers`/`replyTo`. A new shared `email-layout.ts` provides pure, inline-CSS table-based HTML builders on a navy/paper palette (brand kit not yet approved), with no direction arrows and every leaf value escaped. The daily digest's HTML/text rendering was rebuilt on those helpers — removing the old up/down/volatile arrow glyphs, replacing the "Deeper analyst commentary" fallback and the trust line, showing each source as host + article date instead of a raw URL, and adding a `List-Unsubscribe` header. A new render-only `renderWeeklyEmail()` builds "The Beacon Weekly" from the same helpers and validates its input (headline/preheader length, non-empty summary, https-only links, a 90,000-byte HTML cap) — not yet wired to a scheduler or send path. Full detail: `docs/brain/14_CHANGELOG.md`, `docs/brain/LIVE_TODO.md`.

## 2026-11-03 — Database-unreachable admin alert (TASK BE-DBALERT1)

`apps/backend` only. Every existing ops alert reads the database to decide whether to fire, so none of them could fire during a Supabase outage. New check (`4d03756`) probes `signals` once with a 10s timeout; 3 consecutive failures email `ADMIN_EMAILS` via Redis-tracked state (a separate service from Supabase) and re-alert every 6h while still down, then send one recovery email once the database answers again. Wired (`a7fb45b`) as a new 5-minute cron, off only when `ENABLE_DB_HEALTH_ALERT` is exactly `"false"`; neither new env var is set on Railway. Full detail: `docs/brain/14_CHANGELOG.md`, `docs/brain/LIVE_TODO.md`.

## 2026-10-28 — Three layout-overflow fixes from the live check of UI-ALL

`apps/web` only. A live, signed-in production check of the page-layout system below found three places that still scrolled sideways: the dashboard at 768px, the signal table at 1440px, and the asset page's pulse tiles at 768px. All three were breakpoints keyed to window width instead of the space actually available (the sidebar, a hidden side panel, the tiles' own container). Fixed with class-only changes — no colour, copy, API, or logic change. Full detail: `docs/brain/14_CHANGELOG.md`, `docs/brain/LIVE_TODO.md`.

## 2026-10-28 — One page-layout system for the signed-in app

`apps/web` only. All signed-in pages now share one `PageShell`/`PageHeader`/`Toolbar` kit instead of six different wrappers; dashboard gained Sort, active-filter chips, and Table row selection with CSV export; watchlist's add control (a select two buttons couldn't actually open) became a working dialog. Full detail: `docs/brain/14_CHANGELOG.md`, `docs/brain/LIVE_TODO.md`.

## 2026-10-18 — Rendered web test rule

Docs only. A store write, an effect, or a visible change needs a test that renders the component. A source-text match does not count. Full detail: `docs/brain/12_DEPLOYMENT.md`.

## 2026-10-17 — Daily AI budget, admin article time, public collection-time rule

Docs only. Daily ingestion budget stays at $2 until go-live; no monthly-limit variable; gate shadow stays off. Admin ingestion status returns `newestStoredArticleAt` (`ab91e372c219f350167c03dcea0ef0d82574785c`, docs `14d8fbe13bd36e47371401628238c826a5bcd478`). Public pages show no collection time (2026-10-16 rule). Full detail: `docs/brain/LIVE_TODO.md`.

## 2026-10-18 — Alerts badge sync is covered by a render test (`61773da`)

`apps/web` only. The badge write lives in `useSyncUnreadBadge` with the same behaviour: no data leaves the badge alone, and an empty list still clears it. A rendered probe fails above 4 renders. Not browser-checked. Full detail: `docs/brain/LIVE_TODO.md`.

## 2026-10-18 — Story-thread Rule B sample

`apps/backend` only. Re-ran the 7-day three-rule script. Rules unchanged. No winner chosen. Rule B: 322 groups, sizes 1=307, 2=14, 4=1. Full detail: `docs/brain/LIVE_TODO.md`.

## 2026-10-18 — Home pulse direction tile explains asset votes (`125bb0a`)

`apps/web` only. The dashboard home direction tile is labelled "Asset direction votes" and says one signal can add several votes. A single asset still shows "Up / Down". Not browser-checked. Full detail: `docs/brain/LIVE_TODO.md`.


## 2026-10-18 — Same-title merge measurement (`9d76402`)

`apps/backend` only. Read-only script over signals created in the last 30 days: 769 signals, 3 unmerged same-title pairs, 6 signals (0.8%). Reasons split one each across region differs, event date outside the 8-hour window, and summary Jaccard below 0.33. No merge-path change. Full detail: `docs/brain/LIVE_TODO.md`.

## 2026-10-18 — Trust page ACLED line uses fixed sentences (`c7c0185`)

`apps/web` only. `/how-it-works` still reads the latest service_health_events row for ACLED and prints a fixed sentence: connected, or not connected with conflict signals using news sources only. No row hides the line. Stored error text is not printed. Not browser-checked. Full detail: `docs/brain/LIVE_TODO.md`.


## 2026-10-18 — Marker citation popovers use plain language (`169cfd7`)

`apps/web` only. The "Since then" and "Reports" popovers no longer name a file, a path, a table, or a function. A press inside the popover does not close the hover card. Escape and a press outside still close the popover. Not browser-checked. Full detail: `docs/brain/LIVE_TODO.md`.

## 2026-10-18 — Chart markers merge on drawn position; label uses the list date (`83b6f04`)

`apps/web` only. Neighbouring chart markers that were drawn closer than 24px now merge, repeating until every pair is at least 24px apart. The merged marker stays on its highest-severity member and keeps every member. The marker label uses the same local date and time as the list under the chart. Not browser-checked. Full detail: `docs/brain/LIVE_TODO.md`.

## 2026-10-17 — WEB-FINISH: marker merge fix, hover citations, pulse all-assets, how-it-works live limits, alerts badge fix, SignalQuickView parity, AI-search 503 copy, calendar extension

`apps/web` only, 8 commits. (1) Chart-marker merging switched from a 12-count/2%-of-range rule to real pixel distance (`MARKER_MERGE_PX = 24`), fixing a false negative where under-12 clusters never merged; clicking a merged marker now opens a signal list with links instead of jumping to attribution (`9f4cf6e`). (2) Two click-to-open info-citation buttons added to the marker card, on "Since then" and "Reports," naming the real table/code behind each (`fc479b6`). (3) `PulseTiles` gained an optional all-assets mode, now also on the dashboard home; `/api/signals/pulse` accepts no `symbol` param for this (`22f6f9b`). (4) `/how-it-works`'s Limits list ACLED and keyword-fallback lines were found to be static hardcoded text despite an earlier doc claiming they were live-checked — both are now real request-time queries (`471100c`). (5) Fixed a stale-badge bug: the sidebar/mobile-tab unread count never reset to 0 once `/api/alerts/recent` returned an empty page, because the write was gated on `alerts.length > 0` (`c5e51f4`). (6) `SignalQuickView` gained Confidence and Direction fields, matching the display convention already used on the dashboard's featured card and the event page's own Direction row (`1e5a481`). (7) Command palette now shows a distinct "AI answers are unavailable right now" line for a 503 (budget closed), instead of treating it the same as no match (`b19a500`). (8) Economic calendar's EIA/USDA entries extended through 2026-12-16, each date verified against the agency's own calendar; EIA rows gained a visible "Source: U.S. Energy Information Administration" credit line (`82140e9`). All 8: real `next build`, `tsc --noEmit`, and the full `apps/web` test suite (474/474) green. Full detail: `docs/brain/LIVE_TODO.md`.

## 2026-10-17 — Restyle reverted, two migrations applied, new standing rule

A restyle (new palette, Plex Sans + Newsreader fonts, reworked desk shell, keyword presets, desk-polish pass) shipped without founder approval, conflicted with the brand kit and design system, and was reverted in full: `b6eac54`, `c4abe33`, `68125a7`, `c19367e`, `61381c3`. New standing rule: no brand, colour, or font change without founder approval (ADR 048 / D52). `public.cot_positions` and `public.digest_send_log`, both previously written-not-applied, are now applied in production. The `/api/cot` positioning panel stays hidden until `cot_positions` has rows. Full detail: `docs/brain/LIVE_TODO.md`.

## 2026-10-17 — Asset chart markers, price context, positioning panel

`apps/web` only. Markers on the asset price chart are now labelled (severity-band triangle, direction arrow, hover and focus card, merged above 12), also on weekly ranges. The card shows price at the event and the move since from existing points only. New `GET /api/cot` and a positioning panel below the chart. Alert and Monitor-plan copy corrected. Function region `hnd1` tried and reverted. Full detail: `docs/brain/LIVE_TODO.md`.

## 2026-10-17 — Search catalog speed-claim wording

`apps/backend` only. Intelligence Feed catalog copy no longer says real-time or live signal feed. Full detail: `docs/brain/LIVE_TODO.md`.

## 2026-10-17 — Story-thread measurement script

`apps/backend` only. Read-only grouping of the last 48 hours of signals. Sample file is `/tmp/threads-sample.md`, not committed. Full detail: `docs/brain/LIVE_TODO.md`.

## 2026-10-17 — Weekly CFTC positioning collector

`apps/backend` plus one migration. CFTC Disaggregated Futures Only JSON upserts into `public.cot_positions`. The migration is now applied in production (2026-10-17). Full detail: `docs/brain/LIVE_TODO.md`.

## 2026-10-17 — Digest send log (`f6c693d`)

`apps/backend` plus one migration. Each digest run writes counters to `public.digest_send_log`. The migration is now applied in production (2026-10-17). Full detail: `docs/brain/14_CHANGELOG.md`.

## 2026-10-17 — Speed-claim wording on public pages

`apps/web` only. Homepage Analyst pricing feature is "Signals with checkable sources". Telegram connect prompt no longer says "as it happens". Search catalog in `apps/backend` was not changed. Full detail: `docs/brain/14_CHANGELOG.md`.

## 2026-10-17 — Public web health route

`apps/web` only. `GET /api/health` returns `{"status":"ok"}` with HTTP 200 and `Cache-Control: no-store`. No database, Upstash, or auth. Full detail: `docs/brain/14_CHANGELOG.md`.

## 2026-10-17 — Newest stored article time on the admin ingestion status route

`apps/web` only. An admin ingestion status response includes `newestStoredArticleAt`. The public ingestion box stays removed. Full detail: `docs/brain/14_CHANGELOG.md`.

## 2026-10-16 — Public status and how-it-works names

`apps/web` only. `/status` shows Analysis and Data Sources. The how-it-works sources caption is "RSS feeds plus other data sources." The ACLED limit line is unchanged. Full detail: `docs/brain/14_CHANGELOG.md`.

## 2026-10-16 — One database call for event prices

`apps/web` only, plus one SQL file. `get_event_price_bundle` is written, not applied. Until then the event page keeps the three price reads per commodity impact. No speed claim. Full detail: `docs/brain/14_CHANGELOG.md`.

## 2026-10-16 — Search catalog matches the help answer on feed freshness

`apps/backend` only. The search entry for feed freshness matches the help answer and no longer describes a public ingestion banner. Full detail: `docs/brain/14_CHANGELOG.md`.

## 2026-10-16 — Short edge cache on public prices, earlier event-page reads

`apps/web` only. Price 200s use a short public edge cache. The signal list and recent alerts stay uncached. Event detail overlaps two reads that do not need each other. No speed claim. Full detail: `docs/brain/14_CHANGELOG.md`.

## 2026-10-16 — Read-only requests verify the access token locally

`apps/web` only. Read-only GETs use a local token check. Writes stay on the Auth server. Full detail: `docs/brain/14_CHANGELOG.md`.

## 2026-10-16 — Ingestion status route is admin-only

`apps/web` only. Missing session and a normal user get 404. Full detail: `docs/brain/14_CHANGELOG.md`.

## 2026-10-16 — Collection-stalled and 80% daily-cap emails

`apps/backend` only. Two founder emails. Collection silent for 90 minutes while the daily cap is still open (engineering choice: three missed 30-minute cycles). Spend at or above 80% of that cap while it is still open (engineering choice, no source). Once per UTC day each. Full detail: `docs/brain/LIVE_TODO.md`.

## 2026-10-16 — Public status rows are a name and a state

`apps/web` only. `/status` prints a name and a state. Check detail stays off the page. Full detail: `docs/brain/14_CHANGELOG.md`.

## 2026-10-16 — Public pages hide the collection schedule

`apps/web` only. The ingestion status box is gone from dashboard, map, and alerts. Public copy does not name a collector interval. Full detail: `docs/brain/14_CHANGELOG.md`.

## 2026-10-16 — Sources monitored is 30

Docs only. Counted 28 RSS feeds plus 2 collectors (GDELT and GNews). ACLED is not included. Full detail: `docs/brain/14_CHANGELOG.md`.

## 2026-10-16 — Homepage signal count uses a head request

Docs only. The homepage count uses a head request with an exact count. Full detail: `docs/brain/14_CHANGELOG.md`.

## 2026-10-16 — Database notes for indexes, sanctions writes, and retention

Docs only. Full detail: `docs/brain/14_CHANGELOG.md`.

## 2026-10-16 — Web region and event-page timings

Docs only. Web functions run in `iad1`. The database is in `ap-south-1` (Mumbai). `SERVER_TIMING=true` is set on Vercel production. Full detail: `docs/brain/14_CHANGELOG.md`.

## 2026-10-16 — Closed daily budget shows no pause wording

Docs only. The public status page and the dashboard show no pause wording. `budgetClosed` stays on the status API. Full detail: `docs/brain/14_CHANGELOG.md`.

## 2026-10-16 — Event price quotes overlap the raw-event read

`apps/web` only. Flag time and latest start with the other optional reads. The report-time quote still waits for the earliest raw stamp. Full detail: `docs/brain/LIVE_TODO.md`.

## 2026-10-16 — Client fetches stop after 20 seconds

`apps/web` only. Those pages abort a fetch at 20000 ms and show a retry line when it fails. Full detail: `docs/brain/LIVE_TODO.md`.

## 2026-10-16 — Row-security initplan and foreign-key indexes

Migration written, not applied. Full detail: `docs/brain/14_CHANGELOG.md`.

## 2026-10-16 — Public pages and a closed daily cap

`apps/web` only. A closed cap no longer changes the public status lines or the dashboard ingestion box into a pause. Full detail: `docs/brain/LIVE_TODO.md`.

## 2026-10-16 — Service health retention

`apps/backend` only. Sunday 03:00 UTC deletes rows older than 45 days. Full detail: `docs/brain/14_CHANGELOG.md`.

## 2026-10-16 — Sanctions sync writes only changed rows

`apps/backend` and one migration, written not applied. Full detail: `docs/brain/14_CHANGELOG.md`.

## 2026-10-16 — Price and sanctions indexes recorded

Migrations written, not applied. Full detail: `docs/brain/14_CHANGELOG.md`.

## 2026-10-16 — What we build and how it helps users

Docs only. The section is in both product files. Full detail: `docs/brain/14_CHANGELOG.md`.

## 2026-10-16 — Stale pitch lines (254738c)

Docs only. Replaced lines that claimed Bloomberg-level quality, an analyst team, the same caliber of intelligence, or a fixed ratio to Bloomberg's price. Full detail: `docs/brain/14_CHANGELOG.md`.

## 2026-10-16 — Weekly gate pass rate (`d3aaa36`)

`apps/backend` only. Passed counts signals created in the week that include a raw event. Prefilter skips are left out. Full detail: `docs/brain/LIVE_TODO.md`.

## 2026-10-16 — Feed quiet-gap alarm after a pause (`e572d62`)

`apps/backend` only. Silence starts at the later of last_seen and the resume check. A degraded row waits for two quiet checks. Full detail: `docs/brain/LIVE_TODO.md`.

## 2026-10-16 — How-it-works signal counts (`d165222`)

`apps/web` only. Both signal counts on the public how-it-works page use a head-only exact count. A total of 0 stays hidden. The last-7-days count still filters `created_at`. Full detail: `docs/brain/LIVE_TODO.md`.

## PHASE 172 — Dark-theme colour tokens (2026-10-15, `b00cfc0` and bb8e86d)

`apps/web` only. Six hex colours now use the existing dark-theme variables. Full detail: `docs/brain/LIVE_TODO.md`, brain changelog v0.195.0.

## 2026-10-15 — Collection gaps

2026-10-11 08:00 UTC to 2026-10-14 07:30 UTC: no signals were created because the Anthropic Console monthly limit was reached; collection stored 96 rows a day; articles not stored in that window were not recovered. 2026-10-14: the $2 daily ingestion cap was reached at 12:31 UTC; collection pauses until 00:00 UTC; the dashboard and status page say so.

## 2026-10-15 — Status check retry and cached homepage count (`cdcccdd`)

A timed-out status check is retried. The homepage total is cached. Full detail: `docs/brain/14_CHANGELOG.md`.

## 2026-10-15 — Share card (`709827a`)

Root metadata points at the www host for Open Graph and Twitter. Full detail: `docs/brain/14_CHANGELOG.md`.

## 2026-10-15 — Signup source without a cookie (`9da1540`)

Campaign tags and an external referrer host stay in the browser for the visit and are saved on email signup. Full detail: `docs/brain/14_CHANGELOG.md`.

## 2026-10-15 — Singular count-line wording recorded (`04af752`)

Docs only. The wording shipped in `2c977d8`. Full detail: `docs/brain/14_CHANGELOG.md`.

## 2026-10-15 — Safety commits merged (`2c1406c`)

Merge only. Full detail: `docs/brain/14_CHANGELOG.md`.

## 2026-10-15 — Materiality-gate health row linked to the raw event (`3339434`)

`service_health_events.raw_event_id` is written and not applied. Full detail: `docs/brain/14_CHANGELOG.md`.

## 2026-10-15 — Guard for a Claude signal with no event category (`06d420d`)

A missing category on a Claude-classified signal is guarded. A day with no Claude rows stays ok. Full detail: `docs/brain/14_CHANGELOG.md`.

## 2026-10-15 — Weekly materiality-gate counts (`34a5ca2`)

Sunday records judged, passed, rejected, and a sample of stored reasons. No pass-rate target. Full detail: `docs/brain/14_CHANGELOG.md`.

## 2026-10-15 — RSS feed quiet-gap alarm (`5a04fcb`)

View `public.feed_gap_p95` is written and not applied. A paused budget or a provider limit does not alarm. Full detail: `docs/brain/14_CHANGELOG.md`.

## 2026-10-15 — Digest deferred signals limited to 24 hours (`789d422`)

Deferred digest rows require `signals.created_at` within 24 hours. Full detail: `docs/brain/14_CHANGELOG.md`.

## 2026-10-15 — Monthly Anthropic spend warning (`24b92ce`)

Warns at 50% and 90% of the monthly Console limit. Unset `ANTHROPIC_MONTHLY_LIMIT_USD` leaves the check idle. Full detail: `docs/brain/14_CHANGELOG.md`.

## 2026-10-14 — Off-by-default retrieval terms (`32872dc`)

`T2_PAIR_RULE`, `GNEWS_T2_QUERY`, and `GDELT_T2_QUERY` default off. Full detail: `docs/brain/14_CHANGELOG.md`.

## 2026-10-14 — Diagnostic tables in public, GNews and GDELT drop logging (`4cc10c2`)

`public.rss_drop_samples` and `public.gate_shadow_results` applied 2026-10-14. Drop-sample rows are deleted after 14 days. Full detail: `docs/brain/14_CHANGELOG.md`.

## PHASE 171 — Singular wording on the signal count line (2026-10-15, `2c977d8`)

`apps/web` only. One signal and one day use the singular on the loaded-row count line. Full detail: `docs/brain/LIVE_TODO.md`, brain changelog v0.194.0.

## PHASE 170 — Signal region backfill script (2026-10-15, `320453f`)

Migration `20261015150000_signals_region_raw.sql` adds nullable `signals.region_raw`. Written, not applied. The backfill script was not run with `--apply`. Full detail: `docs/brain/LIVE_TODO.md`, brain changelog v0.193.0.

## PHASE 169 — Canonical signal regions (2026-10-15, `fc9113c`)

`apps/backend` and `packages/shared`. Eight region ids replace the six-entry `REGIONS` list. `americas` stays a legacy type member. Full detail: `docs/brain/LIVE_TODO.md`, brain changelog v0.192.0.

## PHASE 169 — Singular wording on the signal count line (2026-10-15, `2c977d8`)

`apps/web` only. One signal and one day use the singular on the loaded-row count line. Full detail: `docs/brain/LIVE_TODO.md`, brain changelog v0.192.0.

## PHASE 168 — "Global" is not a map location (2026-10-15, `2c977d8`)

`apps/web` only. The country value "Global" is not a Locations row. "European Union" stays a place. Full detail: `docs/brain/LIVE_TODO.md`, brain changelog v0.191.0.

## PHASE 167 — Watchlist pulse tiles (2026-10-15, `f2bf0f1`)

`apps/web` only. The watchlist symbol page shows how many signals BBR published for that asset in the last 24 hours, against the 24 hours before. Full detail: `docs/brain/LIVE_TODO.md`, brain changelog v0.190.0.

## PHASE 166 — Record the speed-claim rules and the timing findings (2026-10-15, b9f7084)

Docs only. Speed and timing claims are a standing rule. The tagline "Intelligence before markets move." is HOLD. Seven related queue lines are not started. Full detail: `docs/brain/LIVE_TODO.md`, brain changelog v0.189.0.

## PHASE 165 — Show clock times in UTC and say when collection pauses (2026-10-15, 3071abb)

`apps/web` only. Clock cells on a signal page show UTC. The homepage badge says collection runs while the daily budget is open. Full detail: `docs/brain/LIVE_TODO.md`, brain changelog v0.188.0.

## PHASE 164 — Homepage and dashboard say where the clock and sources can be checked (2026-10-15, 847e9ac)

`apps/web` only. Homepage and dashboard copy name the collection interval and where to check the clock, the sources, and the price baseline. Full detail: `docs/brain/LIVE_TODO.md`, brain changelog v0.187.0.

## PHASE 163 — Signal pages show source time, fetch time, flag time, and delay (2026-10-15, `379b782`)

`apps/web` only. Signal detail shows when the story was reported, when it was fetched, when it was flagged, and the delay. The price line names the quote at the first linked report, at the flag, and now. Feed tags say "Reported" or "Flagged". Full detail: `docs/brain/LIVE_TODO.md`, brain changelog v0.186.0.

## PHASE 162 — GNews collector can use a paid plan's capacity, off by default (2026-10-15, b5b7be0)

`apps/backend` only. `GNEWS_PLAN` is unset in production. Unset or `free` is unchanged. Exactly `essential` requests more articles and runs every query each cycle. Full detail: `docs/brain/LIVE_TODO.md`, brain changelog v0.185.0.

## PHASE 161 — Read-only news-delay probe (2026-10-15, `303bbd7`)

`apps/backend` only. A poll script records GNews and Marketaux articles locally and a report compares them with rss rows. No database writes. Poll was not run. Full detail: `docs/brain/LIVE_TODO.md`, brain changelog v0.184.0.

## PHASE 160 — Breadth close: price-source policy, event-only tier-2 assets, filter-expansion rules (2026-10-15, docs only)

Docs only. Seven tier-2 assets are event-only. `DROP_SAMPLE_STORE` is on; the other retrieval flags and `GATE_SHADOW_ENABLED` are off. Yahoo-sourced prices stay development and test only while there are no paying customers (2026-10-11). Full detail: `docs/brain/LIVE_TODO.md`, brain changelog v0.183.0.

## PHASE 159 — Intelligence Feed pause sentence has a period (2026-10-15, 0b8d1f0)

`apps/web` only. A closed daily classification budget puts a period on the Intelligence Feed detail before the pause sentence. An open budget is unchanged. Full detail: `docs/brain/LIVE_TODO.md`, brain changelog v0.182.0.

## PHASE 158 — Underscore registry symbols on driver-breakdown (2026-10-15, 5345bdf)

`apps/web` only. Driver-breakdown `symbol` may include `_` and still has to be a known commodity, news-only commodity, or forex pair. The signals feed filter uses the same charset. Attribution `asset` is unchanged. Full detail: `docs/brain/LIVE_TODO.md`, brain changelog v0.181.0.

## PHASE 157 — News-only symbols on the driver-breakdown route (2026-10-15, 95c13bd)

`apps/web` only. The driver-breakdown route accepts priced commodities and the news-only commodity list. A news-only symbol still uses the commodity impact column only. Full detail: `docs/brain/LIVE_TODO.md`, brain changelog v0.180.0.

## PHASE 156 — Signal detail step timings (2026-10-15, 5879fc5)

`apps/web` only. `GET /api/signals/:id` sends a `Server-Timing` header only when `SERVER_TIMING` is exactly `true`. The body, status codes, and queries are unchanged. This route does not call the rate limiter. Full detail: `docs/brain/LIVE_TODO.md`, brain changelog v0.179.0.

## PHASE 155 — Ingestion banner when the daily classification budget is closed (2026-10-15, fa40d4b)

`apps/web` only. When every collector reports the daily classification budget closed, the live-ingestion box says collection is paused until the next UTC day, and hides the last-fetched, next-run, and cadence lines. Full detail: `docs/brain/LIVE_TODO.md`, brain changelog v0.178.0.

## PHASE 154 — Map locations list (2026-10-14, cd1cf7f)

`apps/web` only. The map groups the signals already on it by country and lists chokepoints with a 500 km count. A country row limits the markers and opens the existing signal popup. Full detail: `docs/brain/LIVE_TODO.md`, brain changelog v0.177.0.

## PHASE 153 — News-only watchlist cards and detail pages (2026-10-14, 5261650)

`apps/web` only. Vegetable oils, soybeans and soy oil, sugar, coffee, cocoa, aluminium, and nickel can be added to the watchlist and followed. Their cards and detail pages show signals and "News only (no price feed)", and do not request a price. Full detail: `docs/brain/LIVE_TODO.md`, brain changelog v0.176.0.

## PHASE 152 — Daily limit on pair-only keeps (2026-10-14, 53f2543)

`apps/backend` only. Pair-only keeps are capped per UTC day by an in-memory counter (`T2_PAIR_DAILY_MAX`, default 20). The counter also resets on process restart. GNews, GDELT, and RSS consume a slot only when the pair rule is the only reason the item was kept. A closed slot records the same `nokeyword` drop as before, including t2 shadow groups. Full detail: `docs/brain/LIVE_TODO.md`, brain changelog v0.175.0.

## PHASE 151 — Feed table hide-summaries and loaded-row count (2026-10-14, c206391)

`apps/web` only. Table mode can hide the Summary column. A line next to the sorting note counts loaded rows, distinct UTC days, Up, Down, and Other (volatile, neutral, or no primary impact). Full detail: `docs/brain/LIVE_TODO.md`, brain changelog v0.174.0.

## PHASE 150 — Quick-view report count, unique sources, and headlines (2026-10-14, e20a43f)

`apps/web` only. The signal drawer fetches the signal detail route while open and shows the report count, unique outlets, a last-updated time when a merged signal was updated later, and up to five headline links. `domain` falls back to the article URL hostname. A failed fetch leaves the rest of the drawer in place. Full detail: `docs/brain/LIVE_TODO.md`, brain changelog v0.173.0.

## PHASE 149 — News-only commodity tags (2026-10-14, e4a5409)

`packages/shared` + `apps/backend` + `apps/web`. Vegetable oils, soybeans and soy oil, sugar, coffee, cocoa, aluminium, and nickel are classifier and feed-filter tags with no price series. Price sync and `GET /api/prices` stay on the existing 18 symbols. A news-only symbol on the 5-year history route is a 404. Full detail: `docs/brain/14_CHANGELOG.md` v0.172.0, `docs/brain/LIVE_TODO.md`.

## PHASE 148 — Faster USOIL market-impact reads (2026-10-14, ff8d968)

`apps/web` only. `signal_outcomes` pages after the first are read together, and a successful read is cached 5 minutes per sorted asset list. A failed page is not cached. Both market-impact routes start the commodity-price read before waiting on outcome rows. Response shape, copy, and the 3000 ms baseline limit are unchanged. Full detail: `docs/brain/LIVE_TODO.md`, brain changelog v0.171.0.

## PHASE 147 — Weekend-proof watchlist sparkline (2026-10-14, 874c216)

`apps/web` only. The watchlist sparkline samples 7 days into 14 points and, when the price did not change, says so instead of drawing equal bars. `GET /api/prices/history` accepts `points` only with `days`. Full detail: `docs/brain/14_CHANGELOG.md` v0.170.0, `docs/brain/LIVE_TODO.md`.

## PHASE 146 — Replay gate uses the live excerpt, a seeded draw, and `--ids`/`--repeat` (2026-10-14, ad6651a)

`apps/backend` only. The replay script now includes the classifier article excerpt and the live materiality-gate instruction, prints a real publisher label (no `[object Object]`), and draws its 150 rows with a seed you can pass back via `--seed`. `--ids` and `--repeat` added. Flip JSON is written under `apps/backend/.tmp/`. No live Anthropic call. Full detail: `docs/brain/14_CHANGELOG.md` v0.169.0, `docs/brain/LIVE_TODO.md`.

## PHASE 145 — Reconciliation recovered-signal alerts honor the 24h intake window (2026-10-14, 67d97ea)

`apps/backend` only. Recovering an orphaned `raw_event` still creates a signal and still runs `generateSignalAnalysis`; `dispatchAlertsForSignal` now runs only when the article is within the 24h intake window (`event_date`, else `created_at`). `ORPHAN_MAX_AGE_HOURS` stays 36. Full detail: `docs/brain/14_CHANGELOG.md` v0.168.0, `docs/brain/LIVE_TODO.md`.

## PHASE 144 — Fix empty price charts for logged-in users (2026-10-11, bff7471)

`apps/web` only. `/api/prices/history` and `/api/prices` built a cookie client from the raw project URL, but login routes through the separate auth-proxy URL — the cookie names never matched, so logged-in users read as anonymous and got empty charts/sparklines site-wide. Both routes now resolve auth/data through `getRouteSupabaseClients()`; a real DB failure now returns `502`, not a silent empty `200`. The sparkline and drill-down chart show an honest "Price history unavailable right now" + Retry on failure instead of the old "not enough history" text. Fixed a `WatchlistClient` hydration mismatch (React error #418, 11 placeholder cards visible before the real list loaded). New "Price History" `/status` check. Full detail: `docs/brain/14_CHANGELOG.md` v0.167.0, ADR 042/D46, `docs/brain/LIVE_TODO.md`.

## PHASE 143 — Docs: ADR 041/D45 asset admission by coverage state + Permutable/RavenPack claims + Yahoo rights update (2026-10-10, 1150128)

Docs only. New `ADR 041`/`D45`: asset admission now goes by coverage state (event coverage → price coverage → historical validation), not a headline-count or numeric-breadth threshold; roadmap T1/T2/T3 recorded. Updated `docs/brain/00_CURRENT_BBR_CONTEXT.md`'s Permutable section with two more vendor-stated claims and its 28 Sep 2026 live-paper-evaluation page, plus a RavenPack vendor claim. Appended a 2026-10-10 update to the Yahoo Finance decision in `21_PROJECT_BRIEFING.md` (dev/test only pending a price-data-rights memo). Full detail: `docs/brain/LIVE_TODO.md`.

## PHASE 142 — Onboarding: add optional "request a market" free-text field (2026-10-10, `cfa4e54`)

`apps/web` only. Step 2 of `/onboarding` gained an optional 120-char trimmed text input under the asset chips. Non-empty values log a `market_requested` event via `logUsageEvent` → `POST /api/events` (no `once: true`), after the existing `user_preferences` upsert succeeds. No migration, no backend change, no change to step 1 or `use_case`. Full detail: `docs/brain/LIVE_TODO.md`.

## PHASE 141 — Backend: remove runtime dependency on shared, fix probe script type error (2026-10-10, `244dd75`)

`apps/backend`, `packages/shared`, docs. `probe-yahoo-tickers.ts` (`8187d26`) and `probe-futures-quote-fields.ts` (`d52611c`) used `YahooFinance` as a type instead of `InstanceType<typeof YahooFinance>`, breaking `pnpm run build`/`pnpm type-check` since `8187d26` — Railway skipped every backend/workers deploy since `f7847d0`, so PHASE 137–140 (W-REGISTRY, TTF_GAS, RBOB, HEATING_OIL below) never actually shipped to the running backend. Fixed both type errors. Reversed PHASE 137/D44/ADR 040: `apps/backend` no longer depends on `@blue-beacon-research/shared` at runtime — the compiled `dist/` output can't load shared's TypeScript source, and Railway builds with root directory `/apps/backend`, so `packages/shared` isn't present in that build. The registry is now duplicated in `apps/backend/src/lib/commodity-registry.ts`, kept in sync with `packages/shared` by a new parity test. Full detail: `docs/brain/14_CHANGELOG.md` v0.164.0, `docs/brain/LIVE_TODO.md`.

## PHASE 140 — W-ASSETS-ENERGY-3 part 3/3: HEATING_OIL added, batch complete (2026-10-10, 8eb6c17) — ⚠️ merged, not deployed until PHASE 141 fix above

`packages/shared` + `apps/backend` + `apps/web`. Final of 3 new energy assets: `HEATING_OIL` (Heating Oil / ULSD, `HO=F`, USD/gal) added to `COMMODITY_REGISTRY` and the hand-kept catalog lists. Alias sourced only from words already in stored headlines ("diesel"). Real classification check: 15/15 correct this asset, 21/21 across the full batch. Full detail: `docs/brain/14_CHANGELOG.md` v0.163.0, `docs/brain/LIVE_TODO.md`.

## PHASE 139 — W-ASSETS-ENERGY-3 part 2/3: RBOB added (2026-10-10, 6bbada4)

`packages/shared` + `apps/backend` + `apps/web`. Second of 3 new energy assets: `RBOB` (RBOB Gasoline, `RB=F`, USD/gal) added to `COMMODITY_REGISTRY` and the hand-kept catalog lists. Alias sourced only from words already in stored headlines ("gasoline"). Full detail: `docs/brain/14_CHANGELOG.md` v0.162.0, `docs/brain/LIVE_TODO.md`.

## PHASE 138 — W-ASSETS-ENERGY-3 part 1/3: TTF_GAS added (2026-10-10, 70057a8)

`packages/shared` + `apps/backend` + `apps/web`. First of 3 new energy assets, each its own commit: `TTF_GAS` (European Gas/TTF, `TTF=F`, EUR/MWh) added to `COMMODITY_REGISTRY` and the hand-kept catalog lists. Alias sourced only from words already in stored headlines ("european gas"). Also derived 3 previously hand-listed commodity ticker prompt strings from the registry. Full detail: `docs/brain/14_CHANGELOG.md` v0.161.0, `docs/brain/LIVE_TODO.md`.

## PHASE 137 — W-REGISTRY: single commodity-asset registry (2026-10-10, 99964ff)

`packages/shared` + 4 `apps/backend` files. Consolidated every per-commodity-asset fact (Yahoo ticker, Claude allowlist/aliases, RSS filter anchor words) hand-duplicated across 5 files into one `COMMODITY_REGISTRY` export; no asset or value changed, forex untouched. Required adding `@blue-beacon-research/shared` as an `apps/backend` dependency (see ADR 040/D44 in `10_DECISIONS.md`) — a reversal of a prior "duplicate rather than depend" pattern elsewhere in the backend, flagged explicitly rather than applied silently. Full detail: `docs/brain/14_CHANGELOG.md` v0.160.0, `docs/brain/LIVE_TODO.md`.

## PHASE 136 — W14-W: price stale threshold, GDELT credit, Data-as-of stamps (2026-10-09, `8edc57d`)

`apps/web` only. `PriceTicker` stale threshold widened to 60 min to match the decoupled 15-min price-sync cadence (PHASE 135). `LegalDisclaimerFooter` links a GDELT Project attribution. Dashboard, map, and watchlist each show a "Data as of" timestamp from already-fetched data, no new queries. Full detail: `docs/brain/LIVE_TODO.md`.

## PHASE 135 — W14-1: RSS official-tier age window/keyword bypass, exclude-list split, log-only year rule, decoupled price cron (2026-10-09, `96ff0e7`)

`apps/backend` only. Official agency RSS feeds (EIA, Fed, ECB, BoE, USTR, RBI, BoJ) get a 24h age window and skip the keyword gate; world/finance stay at 4h. Exclude keywords split into hard (always drops) and ambiguous (drops only with no geopolitical/commodity anchor). Historical-year exclude is now log-only. Price sync moved to its own `PRICE_SYNC_CRON` (default every 15 min), off the news ingestion cron. Full detail: `docs/brain/LIVE_TODO.md`, `docs/brain/15_INGESTION_PIPELINE.md`.

## PHASE 134 — About page event-detection sentence corrected (2026-10-09, `8025544`)

`apps/web` only. The "01. Event Detection" step on `/about` named sources ("ACLED and GNews") that aren't real collectors in this codebase; it now says "Public sources, including GDELT, news APIs and RSS feeds, are scanned on a regular collector schedule and turned into structured events." No other line, file, or test touched. Full detail: `docs/brain/LIVE_TODO.md`.

## PHASE 133 — Real logo/favicon across web + mobile, replacing every placeholder (2026-10-09, 45775e3)

Favicon, apple-touch-icon (new), `Logo.tsx`, `PublicHeader`/homepage/auth-page/Sidebar/login/signup brand marks, and all 6 mobile icon/splash files replaced with the founder's real logo, derived from 3 clean source crops via Pillow color-keying (the other 4 supplied crops have baked-in shadows/rounded-tile mockup treatment and were not used as sources). Full technical detail: `docs/brain/14_CHANGELOG.md` v0.157.0, `docs/brain/LIVE_TODO.md`.

## PHASE 132 — Homepage pricing honesty + terms age line (2026-10-09, `711aff8`)

`apps/web` only. Homepage pricing keeps the Monitor button as "Get started" and labels Analyst and Pro "Paid plans opening soon". A short note under the grid says paid plans are not open for purchase yet. `/terms` "Accounts and access" now starts with an 18-or-older sentence. Last updated stays October 2026. No form, waitlist, or new route. Full detail: `docs/brain/14_CHANGELOG.md` v0.156.0.

## PHASE 131 — Privacy page payment and analytics sentences corrected (2026-10-09)

`apps/web` only. `/privacy` no longer says a payment processor already handles payment details, and it no longer says subscription identifiers are stored. There is no live checkout in `apps/web` or `apps/backend`. The analytics sentence no longer claims an opt-out; questions go to support@bluebeaconresearch.com. Last updated stays October 2026. Full detail: `docs/brain/14_CHANGELOG.md` v0.155.0.

## PHASE 130 — Sitemap entries for `/accuracy` and `/status` (2026-10-09)

`apps/web` only. Public `/accuracy` and `/status` are now in the sitemap (monthly, priority 0.5). `robots.ts` unchanged. The sitemap base is `NEXT_PUBLIC_APP_URL`; the live file already lists `https://bluebeaconresearch.com`. Full detail: `docs/brain/14_CHANGELOG.md` v0.154.0.

## PHASE 129 — Public Claude disclosure (2026-10-09)

`apps/web` only. Homepage step "02. Research Assessment" adds one sentence: classification uses Anthropic's Claude models; a keyword fallback runs only when no Claude client is configured; if Claude is unavailable, classification waits. `/how-it-works` claim/proof table gains a seventh row: Claude records market impact (including an up, down, or volatile reading) and does not recommend a position, a size, or an entry or exit. No model version names and no logo. Full detail: `docs/brain/14_CHANGELOG.md` v0.153.0.

## PHASE 128 — Public About page (2026-10-09)

`apps/web` only. New `/about` page: what the platform is, the homepage's three steps, the existing no-investment-advice sentences, and support@bluebeaconresearch.com. No founder name, address, or legal entity. Homepage Research column links to it; `/about` is in the sitemap. Full detail: `docs/brain/14_CHANGELOG.md` v0.152.0.

## PHASE 127 — Privacy page rewritten from verified code (2026-10-09)

`apps/web` only. `/privacy` keeps its existing paragraphs and states, from the code, what user-linked data is stored, which processors are actually wired, the weekly retention windows, which cookies and analytics calls exist, and exactly which fields are sent to Anthropic (no account id, email, or name; classification also sends a cleaned publisher excerpt when the feed stored one). Export or deletion is by email to support@bluebeaconresearch.com. No payment processor was confirmed, so none was added. Full detail: `docs/brain/14_CHANGELOG.md` v0.151.0.

## PHASE 126 — Public Terms of Service page (2026-10-09)

`apps/web` only. `/terms` was a short stub titled "Legal Protocol," with a missing apostrophe in "Blue Beacon Researchs" and a homepage footer that still said "Terms (full docs coming soon)." The page is now headed "Terms of Service," the possessive is fixed, and the existing clauses — including the twelve-month / $100 aggregate liability cap — are unchanged. New short sections cover the service (geopolitical and economic research for commodity markets), the existing no-investment-advice wording, accounts, acceptable use (the existing fair-use / rate-limit / scraping sentence), automated analysis (public news sources classified by automated systems, including Anthropic's Claude models, and able to be wrong or late), changes, and contact at support@bluebeaconresearch.com, plus "Last updated: October 2026." Subscriptions and billing was not written: `apps/web` has no live checkout (no `stripe`, `razorpay`, or `checkout` usage). No legal entity, governing law, jurisdiction, or address. Footer link text is now "Terms"; its classes are unchanged. Full detail: `docs/brain/14_CHANGELOG.md` v0.150.0.

## PHASE 125 — Docs sync for the 2026-10-06 ships (2026-10-07)

Docs only. Each line is a commit already on `main`. Renumbered from PHASE 124 because `199081c` already claimed PHASE 124.

- `0c9b4b6` — temporary Anthropic errors defer classification instead of a keyword guess. One bad article does not stop the batch.
- `c468485` — when the daily classification budget is closed, Data Pipeline shows Degraded and Intelligence Feed keeps its status with a pause suffix. No dollar amount and no reopen clock time.
- `cf0711f` — the classifier user prompt includes a cleaned article excerpt when the feed stored one. A missing summary, including every GDELT item, leaves the prompt unchanged.
- `41c19ce` — one email when the daily ingestion classification budget closes. The spend-limit mail no longer describes a keyword fallback that no longer runs.
- `5707819` — a deferred `classifyEvent()` result is not stored as a signal and is not treated as a real rejection on ACLED or the dormant classifier. `materiality_checked_at` stays unset.
- `c0e1f60` — homepage and How It Works copy matches the pause-instead-of-guessing path. ACLED is not described as a scanned source.
- `a186404` — outcome reads are paged and one duplicate no longer drops the batch. No outcome had been scored since 2026-09-13. 723 outcome rows were written on 2026-10-06.
- `e51bb1e` — planning-note ids that are not in git were removed from comments and the listed docs. Already recorded as brain changelog v0.147.0; the SHA is named here.
- `6a88053` — events POST logic lives in `lib/events-post-handler.ts`. The route file exports `POST(request)` only.
- `b4b52f1` — read-only view `feed_yield_daily`. Migration written, not applied. Counts rows saved against rows that appear on a signal. `SELECT` for `service_role` only. No threshold.
- `48f77ce` — GDELT DOC artlist freeze: one request returned HTTP 200 whose newest `seendate` was still 2026-10-02T10:45:00Z. The list was frozen from 2026-10-05 12:00 to 2026-10-06 07:00 UTC and recovered at 10:00 UTC.
- `7438ec9` — when the classifier cannot run, collection pauses and no signal is created from a keyword guess. The keyword fallback applies only when no research-model client is configured.

Corrections recorded with these ships: GDELT `maxrecords` is 250 (`3d5e244`, 2026-09-26). An HTTP 429 from GDELT gets one retry then stops (`e677efc`, 2026-09-06; delay is 5 seconds times 2 to the attempt, plus up to 10 seconds of jitter, as in `gdelt-collector.ts` on `7438ec9`). Cross-source merge uses Jaccard 0.33 on summaries since 2026-09-25 (`d67ae2b`).

## PHASE 124 — W12-C: drop routine insider-trade and analyst-rating headlines (2026-10-07, `199081c`)

`apps/backend` only. Insider-trade and analyst-rating titles are dropped in the shared relevance filter after the hard exclude and before the finance-tier pass-through. Each drop is logged. Measured 2026-10-07: 103 of 1,111 headlines matched and none became a signal; the patterns are in-sample. Full detail: `docs/brain/14_CHANGELOG.md` v0.148.0.

## PHASE 123 — TASK PERS-Pn: asset-page Follow/Following toggle (2026-10-02, merged into main 2026-10-06 per W7-MERGE)

`apps/web` only. New Follow/Following button on the asset drill-down page, toggling the symbol in/out of the real watchlist (`user_preferences.watchlist_symbols`) through the existing preferences hook — no new API route. Kept distinct from the pre-existing "You follow this" chip, which is a different preference field. Logged-out click round-trips through sign-in back to the same page via a new, validated redirect param on the shared post-auth redirect logic. A gate the task named (`watchlist.max_symbols` via `lib/entitlements.ts`) does not exist anywhere in this repo as of this merge — flagged rather than fabricated, not built. Full test suite + type-check + build all clean; not live-browser-tested (logic change, not a rendering bug). Full detail: `docs/brain/14_CHANGELOG.md` v0.146.0 (renumbered from v0.136.0 on merge).

## PHASE 122 — Telegram alert feedback buttons, PERS-Pn (2026-10-02, merged into main 2026-10-06 per W7-MERGE)

`apps/backend` only. Telegram alerts now carry an inline Useful / Not useful / Mute topic keyboard; a tap is handled by a new `callback_query` branch in the webhook route, which verifies the answering chat owns the alert (via `user_channels`) before recording the feedback — a chat that doesn't own the alert is ignored, not just unauthenticated-rejected. `mute_topic` records feedback only in this version; it does not touch alert rules or thresholds. The alert-dispatcher's Telegram send now writes its `alerts_sent` row immediately, before sending, so the keyboard can reference the real row id instead of a separate token — merged alongside the earlier `match_reason` field so the direct insert carries it too. New migration is written but **not yet applied live** — two Supabase connection timeouts this session, a connectivity issue rather than a design block; plus `TELEGRAM_BOT_TOKEN` is still unset, so no end-to-end live check was possible yet either way. 9 new unit tests (keyboard shape/byte-limit, callback parsing, ownership) all pass; full backend suite + type-check clean. Full detail: `docs/brain/14_CHANGELOG.md` v0.145.0 (renumbered from v0.136.0 on merge), `04_DATABASE.md`, `16_MIGRATION_CHECKLIST.md`.

## PHASE 121 — PERS-Pn: alert match-reason (why a rule matched) (2026-10-02, merged into main 2026-10-06 per W7-MERGE)

`apps/backend` + `apps/web`. Alert cards (web + chat) explained *that* a signal matched a rule but not *why*. New nullable `alerts_sent.match_reason jsonb` (migration **written, not applied to the live DB** — see `16_MIGRATION_CHECKLIST.md`). `dispatchAlertsForSignal()` computes a reason per matched rule: tier 1 = the signal's own commodity/forex asset is on the user's `user_preferences.watchlist_symbols`, tier 2 = a commodity/forex filter AND the region filter both matched, tier 3 = only one of the rule's configured filters matched. Tier is for display/ordering only and is computed after the existing hard pass/fail filter — it never changes whether an alert is sent. `buildAlertBody()` appends one plain line ("Matched because you follow: COPPER, Chile" — no scoring, no percentages); the web `/alerts` page card renders the identical line under its existing "Alert threshold" section, sourced from the same `match_reason` row via `GET /api/alerts/recent`'s existing `select("*")` (no route change needed). New unit tests cover tier 1/2/3 boundaries and a full input sweep proving no combination of inputs can be mistaken for a "skip" signal. Full detail: `docs/brain/14_CHANGELOG.md` v0.144.0 (renumbered from v0.136.0 on merge), `08_CURRENT_STATUS.md`, `05_API.md`, `06_COMPONENTS.md`, `04_DATABASE.md`.

## PHASE 120 — Alert-dispatcher per-user daily budget + per-story cooldown (doc 298 algorithm A2) (2026-10-02, merged into main 2026-10-06 per W7-MERGE)

`apps/backend` only. Two new alert-fatigue gates ahead of sending an alert: a 30-minute cooldown that skips a repeat alert for the same story (reusing `signal-merge.ts`'s own duplicate-story similarity check), and a 10-per-day budget that defers any alert past that count to the next daily digest instead of dropping it. Severity-10 signals and escalation re-alerts bypass both, matching the existing quiet-hours exception. Both numbers are explicitly flagged as design choices, not measured constants. New migration adds the digest-deferral flag and status value to `alerts_sent` — written but not yet applied live (Supabase connection timeout this session). Full detail: `docs/brain/14_CHANGELOG.md` v0.143.0 (renumbered from v0.136.0 on merge — PHASE 113/v0.136.0 was already in use for W7-ASSET-LISTS).

## PHASE 119 — W7-AUTH-RESILIENCE: don't sign users out on a Supabase Auth hiccup (2026-10-05, backfilled)

`db138a7` — 3 files changed, 319 insertions(+), 50 deletions(-)
Files: `apps/web/proxy.ts` (+test). Full detail: `docs/brain/14_CHANGELOG.md` v0.142.0.

## PHASE 118 — W7-UI-FIXES: remove fabricated UI content across dashboard/map/alerts/watchlist, + D6 Vercel Analytics removal amendment (2026-10-05, backfilled)

`7fa3596` — 13 files changed, 249 insertions(+), 35 deletions(-); `990594e` (amendment) — 2 files changed, 2 insertions(+), 2 deletions(-)
Files: `apps/web/app/(dashboard)/{alerts,dashboard}/page.tsx` (+test), `map/page.tsx`, `app/layout.tsx`, `components/layout/Sidebar.tsx` (+test), `components/signals/{DriverBreakdownChart,SeverityBadge}.tsx` (+test). Full detail: `docs/brain/14_CHANGELOG.md` v0.141.0.

## PHASE 117 — W7-STATUS-FIX: /status cutoffs follow real ingestion interval + Classifier check (2026-10-05, backfilled)

`765dfb5` — 3 files changed, 174 insertions(+), 34 deletions(-)
Files: `apps/web/lib/status-checks.ts` (+test). Full detail: `docs/brain/14_CHANGELOG.md` v0.140.0.

## PHASE 116 — W7-DEDUPE-KEY: fix 24-byte truncated external_id collision, + GDELT same-list diagnostic amendment (2026-10-05, backfilled)

`bcc0da8` — 8 files changed, 252 insertions(+), 24 deletions(-); `60ce8f9` (amendment) — 2 files changed, 18 insertions(+)
Files: `apps/backend/src/lib/external-id.ts` (+test), `src/workers/{gdelt,gnews,rss}-collector.ts`. Full detail: `docs/brain/14_CHANGELOG.md` v0.139.0.

## PHASE 115 — W6-ACLED: quiet 24h back-off on 403, JSON error bodies, honest source count (2026-10-01, backfilled)

`ca641cd` — 9 files changed, 395 insertions(+), 24 deletions(-)
Files: `apps/backend/src/services/acled.service.ts` (+test), `src/workers/acled-collector.ts` (+test). Full detail: `docs/brain/14_CHANGELOG.md` v0.138.0.

## PHASE 114 — W5-PAGE-WEB: fix silent list cut-offs on alerts + related events (2026-10-01, backfilled)

`3c4efc1` — 10 files changed, 278 insertions(+), 36 deletions(-)
Files: `apps/web/app/(dashboard)/alerts/page.tsx`, `app/api/alerts/{recent,rule-stats}/route.ts`, `app/api/signals/[id]/route.ts`, `lib/paged-range-fetch.ts` (+test). Full detail: `docs/brain/14_CHANGELOG.md` v0.137.0.

## PHASE 113 — W7-ASSET-LISTS: COPPER/XAGUSD filter coverage + USDINR forex pair (2026-10-05)

`apps/backend` + `apps/web` + `packages/shared`. The classifier and price-syncer already supported COPPER/XAGUSD (PHASE 112-era W7-ASSETS-COPPER-SILVER, 2026-10-04), but the two user-facing filter lists never got them — fixed here. USDINR added as a new live forex pair end-to-end (founder decision D2a, Oct 5; D2b — no equities — stands), verified against a real Yahoo Finance quote before any code was written. Recorded as D38/ADR 034. Full detail: `docs/brain/14_CHANGELOG.md` v0.136.0.

## PHASE 112 — Public `/how-it-works` research-integrity page (2026-10-01)

`apps/web` only (W2-TRUST). A claim/proof table (6 claims, each verified against code or live data before being written — nothing dropped) plus a 3-number live stats bar: total signals and signals-in-last-7-days (live Supabase counts, server-computed per request) and "sources monitored" = 28 RSS feeds + 3 other collector modules (GDELT/GNews/ACLED), counted from code constants, not a DB query. A failed stat query hides that number instead of rendering 0. Limits section, live-checked against `service_health_events`: ACLED is still failing auth today, so "not yet ingesting" is current fact, not stale copy. No accuracy percentage anywhere on the page — links to the existing `/accuracy` page instead, per explicit instruction. Reuses `/accuracy`'s header/footer and color tokens, no new colors; claim/proof table is a responsive grid, not an HTML table, so no horizontal scroll at phone width. Footer link + sitemap entry added. New tests for the stats-formatting helper and the sitemap entry. Full detail: `docs/brain/14_CHANGELOG.md` v0.135.0, `06_COMPONENTS.md`.

## PHASE 111 — TASK W1-CHOKE: chokepoints sourcing cleanup + grouped chokepoint list panel (doc claude/278 item 4.6) (2026-10-01)

`packages/shared` + `apps/web`. Re-applied PHASE 110's membership-only/no-weights sourcing rule to `chokepoints.ts`: this session's network still blocks `eia.gov`/`usda.gov` (confirmed via direct fetch attempts), so per the task's "do not guess" instruction, Bab-el-Mandeb lost its gas link (LNG volume reported as ~0 this period), and Panama Canal and Turkish Straits were emptied of every commodity that couldn't be confirmed from an openable document this session — Hormuz/Malacca/Suez/Danish Straits unchanged, Gibraltar still empty. Separately, the map popup's chokepoint-signal-matching logic was extracted into a reusable, unit-tested `signalsNearChokepoint()` helper (`apps/web/lib/chokepoints.ts`), and a new "Chokepoints" list panel was added under the existing map toggle — one row per chokepoint with its live signal count and direction split, a click flies the map to it, and a chokepoint with no sourced commodity link reads "No commodity link found (no source)" instead of a count. `FilterBar`/dashboard untouched. Verified via full `pnpm --filter web test` suite + `tsc --noEmit` on `apps/web` and `packages/shared`; not live-browser-tested. Full detail: `docs/brain/14_CHANGELOG.md` v0.134.0.

## PHASE 110 — Map chokepoints layer, #127 leftover chokepoint half (2026-09-30)

`packages/shared` + `apps/web`. New static `CHOKEPOINTS` reference list (8 entries: Strait of Hormuz, Strait of Malacca, Suez Canal, Bab-el-Mandeb, Panama Canal, Turkish Straits, Strait of Gibraltar, Danish Straits) in `packages/shared`, membership-only commodity links type-enforced against `COMMODITIES` (a bad symbol fails the shared package's type-check), sourced per entry — mostly the U.S. EIA "World Oil Transit Chokepoints" report plus USDA/Panama Canal Authority grain-transit data; Strait of Gibraltar deliberately left with no commodities and a "no source found" comment rather than a guess. New toggleable "Chokepoints" layer on the map (default off), same add-source/add-layer pattern as the existing heatmap/cluster layers; clicking a marker shows a count of the current filtered signals whose commodities match that chokepoint's list within 500 km (new `haversineDistanceKm()` helper — no distance helper existed anywhere in the codebase before this, checked both `geo-coords.ts` and `geo-resolver.ts`). No severity-scoring change, no new database table, no change to the existing layers' behavior. Verified via full `pnpm --filter web test` suite + `tsc --noEmit` on `apps/web` and `packages/shared`; not live-browser-tested. Full detail: `docs/brain/14_CHANGELOG.md` v0.133.0.

## PHASE 109 — Driver-breakdown FX undercounting fix, load-error honesty, overlay alignment (2026-10-01)

`apps/web` only, follow-up to PHASE 105. Founder-verified live SQL: a forex symbol's signals are tagged in BOTH `commodity_impacts` and `currency_pair_impacts` (EURUSD 248 vs 39, USDRUB 71 vs 16), but the driver-breakdown route only read `currency_pair_impacts` for forex, undercounting every FX chart. Route now queries both columns and de-dupes by signal id via a new pure helper, unit-tested. Live-verified against a direct SQL union-count: EURUSD 39→287, USDRUB 16→87, exact match; USOIL (commodity, unaffected) unchanged at 1276. The watchlist page's own signal list/count were checked and found already correct (they already query both columns). Also in this pass: a rate-limit/DB error on the route no longer renders as a false "no signals" state; a note appears when a window is mostly "Uncategorized"; the price-chart overlay's two percent-change lines now share one real start date instead of each reading 0% from a different one; a note explains when overlay hides event markers/attribution; and the driver chart no longer refetches on every hover or overlay pick. Full test suite + type-check clean; live-verified via curl against a dedicated dev instance, not a full browser walk. Full detail: `docs/brain/14_CHANGELOG.md` v0.132.0.

## PHASE 108 — ACLED collector: real root-cause fix, corrected endpoints (2026-10-01)

`apps/backend` only. PHASE 99 below ("ACLED collector activated," 2026-09-28) was wrong, corrected in place. Founder verification: `raw_events` has zero `source='acled'` rows ever; the real Railway log reads `ACLED Login Failed: getaddrinfo ENOTFOUND api.acleddata.com` — the host the old code posted to doesn't resolve. The "confirmed live" health row PHASE 99 cited was that DNS failure being silently swallowed and logged as a false "ok." Fetched ACLED's current API docs and rewrote `acled.service.ts` to the real endpoints (`acleddata.com/oauth/token` for auth, `acleddata.com/api/acled/read` for events, `event_id_cnty` as the dedup key in place of the non-existent `data_id`); a login/read failure now throws and surfaces as `service_health_events status=error` instead of a false "ok." New unit tests (mocked axios) cover success, login failure, read failure, and a genuine zero-event success. Full backend test suite + type-check clean. **Not yet verified live** — no ACLED credentials in the fix environment; founder should check `raw_events`/`service_health_events` post-deploy (queries in `LIVE_TODO.md`). Full detail: `docs/brain/14_CHANGELOG.md` v0.131.0.

## PHASE 107 — Headline-placement severity bonus DISABLED, founder decision D9 (2026-10-01)

`apps/backend` only, same day as PHASE 106. Founder verification measured the placement detector against all 2,993 stored signals: it matched "headline" on ~89.5% of titles — too broad to work as a real placement signal, so the +1 bonus was effectively a near-uniform severity bump rather than a placement-aware one. `HEADLINE_PLACEMENT_SEVERITY_BONUS` set to 0; detection, collector wiring, and the `[headline-placement]` log line are unchanged and stay live, recording the real headline/body/none split as data for a future redesign. Tests rewritten to stop depending on the constant's shipped value (an explicit `bonus` parameter now covers the bonus-application/clamp logic directly), plus a new test asserting the shipped constant is 0 and a new test proving duplicate articles score identically regardless of placement. Re-enabling needs a redesigned placement test and a real check against `signal_outcomes`. Full detail: `docs/brain/14_CHANGELOG.md` v0.130.0.

## PHASE 106 — Headline-placement severity bonus, claude/277 A6 (2026-10-01)

`apps/backend` only. New bonus-only severity adjustment: the 3 live-source collectors now detect whether a story's trigger keywords appear in the headline or only the body (`lib/headline-placement.ts`, reusing the existing relevance-filter keyword lists — no new taxonomy), and a small `+1` bonus (`HEADLINE_PLACEMENT_SEVERITY_BONUS`, settable to 0) applies only on a headline match, on both the real-Claude and heuristic classification paths. Confirmed via full-repo grep that no Goldstein/chokepoint/actor severity-bonus system actually exists in code — that was a documented-but-never-implemented spec, corrected in `17_SIGNAL_ENGINE.md` §2.2. Step 0 read-only verification also confirmed `signal-merge.ts`'s dedup behavior unchanged and that `signals.novelty` affects display only, never ranking/gating. Verified via full backend test suite (incl. new tests) + type-check. Full detail: `docs/brain/14_CHANGELOG.md` v0.129.0.

## PHASE 105 — Watchlist driver-breakdown chart, correlated-instrument overlay, XAGUSD coverage (2026-10-01)

`apps/web` + `packages/shared`. New stacked-area "Signal Drivers" chart on the watchlist symbol page (daily signal counts by event category, new `GET /api/signals/driver-breakdown` route, client-side legend toggle, honest empty state for zero-signal assets). New "Compare with" control overlays a same-category peer instrument as a percent-change line on the price chart (never two absolute price scales on one axis). `COMMODITIES` gained Silver (`XAGUSD`) so every tracked instrument has a watchlist page — zero signals yet, classifier untouched. Verified via full test suite + type-check and a live browser walk. Full detail: `docs/brain/14_CHANGELOG.md` v0.128.0.

## PHASE 104 — Min-sources feed filter + free CSV export (2026-09-30)

`apps/web` + `apps/backend`. New "Min sources" filter on the shared `FilterBar` (dashboard + map), backed by the existing `sources_count` column — new `minSources` query param on both the Next.js BFF and Fastify signals routes. New "Export CSV" button on the dashboard: client-side export of the currently filtered/loaded feed (Date/Event/Summary/Type/Direction/Impact/Sources/Topic), free for every plan tier, no plan gate. Severity floor and ranking untouched. Verified via full test suites (web + backend) and type-check on both apps; not live-browser-tested. Full detail: `docs/brain/14_CHANGELOG.md` v0.127.0.

## PHASE 103 — Signal archive/search page (2026-09-29)

`apps/web` (+ search-catalog entry in `apps/backend`). New `/archive` page under the `(dashboard)` route group so a user can jump to older signals by date, Oil/Grain/Metals desk, region, or keyword instead of scrolling the live feed. Same `signals` table, no severity floor, no recency cutoff, keyset-paginated newest-first. Sidebar + Cmd+K. Not backlog C17 (40-year historical archive). Full detail: `docs/brain/14_CHANGELOG.md` v0.126.0.

## PHASE 102 — Infinite scroll for the default Intelligence Feed view (2026-09-29)

`apps/web` only. Follow-up to PHASE 101 immediately below: that fix made the tiered *window* honest, but the window was still a hard exclusion on the whole feed — scrolling past the first ~15-40 items showed "End of signal stream" even though 2,387 severity≥4 active signals exist against only 39 in the last 7 days. Page 1 of the default view is unchanged (same tiered fallback). Every page beyond it now draws from the full active + severity-filtered set with no time cutoff, via a real database keyset cursor (the same mechanism the "newest" sort already uses), relevance-ranked in chunks rather than the old growing-fetch approach. The dashboard's "Load more" is now scroll-triggered (auto-loads near the bottom of the list) instead of click-only, and the end-of-list message honestly says "You've reached the earliest signal on record (**date**)" only once pagination genuinely exhausts the real set — an explicit filter running dry still shows the previous generic label. **Known limitation, disclosed not hidden:** a live production sweep reached ~93% of the qualifying set before correctly reporting the true oldest date, with zero duplicates; the remaining ~7% is a bounded edge effect at the page-1→page-2 handoff specifically (documented in-code), not a systemic gap — fully closing it would need a database-side ranking function, out of scope here. Verified via type-check, lint, existing unit tests, and a live production-data sweep (not live-browser-tested — a data/pagination change, not a visual one). Full detail: `docs/brain/14_CHANGELOG.md` v0.125.0.

## PHASE 101 — Tiered default-window feed-fill fallback, "Just In" zone, honest featured-card fix (2026-09-29, `f7cfa36`)

`apps/web` only. The default (no `window` param) Intelligence Feed view's hard 24h cutoff (fixed the previous session, PHASE 95 below) was correct but made a genuinely thin-inventory day look identical to a broken feed. It's now a tiered fallback: try 24h, then widen to 72h then 7d only if there aren't enough matching signals (a new `MIN_FEED_FILL = 12` constant), and stop — never wider than a week; the explicit window picker still covers that on request. The response now says which tier actually resolved and separately surfaces the 5 freshest signals ("Just In") from that same candidate set. Riding along: the dashboard's featured hero card — previously a hardcoded "first severity-8-or-higher story" rule that was only safe while the window couldn't widen past 24h — now picks the single freshest signal instead, and a small honest line tells the user when the window actually widened, so this never repeats the earlier invisible-widened-window mistake. Verified live against production data (real signal counts checked at each tier) and in a real logged-in browser session, not just code review. Full detail: `docs/brain/14_CHANGELOG.md` v0.124.0.

## PHASE 100 — #257: Backtesting Lab fake-results UI disabled (2026-09-28, `18bde16`)

`apps/web` only. Founder-raised: Backtesting Lab is a first-class sidebar nav item, not a hidden page, and its results panel still rendered `Math.sin()`-based synthetic numbers/chart/table even after the 2026-09-23 pass (`4651f6c`) removed the fabricated "GENESIS-X_V4" engine name and hardcoded accuracy stat — the `isDemo` disclaimer alone wasn't judged sufficient. Fix: `page.tsx`'s existing results block is now gated behind a new `const SHOW_DEMO_BACKTEST_RESULTS = false` flag that always evaluates false — the stats grid/table JSX is kept intact, not deleted, commented as parked for reuse once #171 (real engine) ships. A sibling block renders instead: a plain "Real historical backtesting isn't available yet. We don't want to show you results that aren't based on your actual account data or real historical prices." card, no numbers, no chart. Query form (event/region/commodity/horizon selectors, Popular Simulations cards) unchanged and fully functional — only the "Run backtest" outcome changed. `api/backtesting/route.ts`'s `mockResult()` generator and `isDemo: true` flag left completely untouched, marked `PARKED 2026-09-28`. No lookahead-bias/point-in-time-integrity logic added — there's no real data to audit yet; stays with backlog #215 until #171 ships. Verified: `tsc --noEmit` clean. Not live-browser-tested — pure JSX-gating change, no new interaction logic. Full detail: `docs/brain/14_CHANGELOG.md` v0.123.0, `docs/brain/08_CURRENT_STATUS.md`, `docs/brain/06_COMPONENTS.md` §3.9.

## PHASE 99 — ACLED collector activated; UI mentions restored (2026-09-28)

**⚠️ CORRECTED 2026-10-01 — the "confirmed genuinely live" claim below was false**, a bug swallowed a DNS failure into a false "ok." See PHASE 108 above for the real root cause and fix.

Founder set `ACLED_EMAIL`/`ACLED_PASSWORD` on Railway (free account, $0 cost) and redeployed. No code change needed — the integration was already fully built, just missing credentials. Confirmed genuinely live (not just deployed): a real successful ACLED connection logged in `service_health_events` at 14:01 UTC. Restored the 3 ACLED mentions in web copy that were removed 2026-09-23 while it was inactive (homepage, dashboard coverage line, `/status` page) — now accurate again. Full detail: `docs/brain/14_CHANGELOG.md` v0.122.0.

## PHASE 98 — RSS feed roster expanded 25→28, #238: RBI/BoJ/EIA Today-in-Energy added (2026-09-28)

Pushed RSS coverage further toward the 50-100 feed target. Live-verified 5 candidates with the collector's real User-Agent, same bar as #255 (real RSS/Atom, current dated items, no listicle guessing). **Added, 3 world-tier:** Reserve Bank of India (press-releases feed, resolved off RBI's own RSS category page), Bank of Japan (found via a link on its homepage — no confirmed feed existed for BoJ before), EIA "Today in Energy" (a second, distinct EIA feed alongside the existing EIA Press Releases). **Rejected, 3:** IMF News (Akamai 403, same fingerprinting pattern as USDA). S&P Global Commodity Insights (403 on every path tried, both URL forms the domain uses — no working feed found). EIA "This Week in Petroleum" (a real feed, but dead in practice — newest item ~11 months old with malformed dates). `CONFIGURED_RSS_FEED_COUNT` 25 → 28. Full detail: `docs/brain/14_CHANGELOG.md` v0.121.0, `docs/brain/LIVE_TODO.md`.

## PHASE 97 — "What would prove this signal wrong" field (#216), Analysis tab only (2026-09-28)

Two-part task. **Part 1 (point-in-time-integrity backtesting audit) dropped:** premise didn't hold — the backtesting engine has no database queries at all, both backend and web routes return synthetic mock data (already disclosed via `isDemo`), and a real engine is un-started backlog item C1/#171. Nothing to audit; writing a "verified point-in-time integrity" comment onto sine-wave demo data would itself have been fabricated-legitimacy. **Part 2 (`invalidation_condition`) shipped:** `classifyEvent()` gains a new field — one plain-language sentence naming the specific reported fact that, if false/unconfirmed/different, would undercut the event's market-impact assessment, grounded in the article's own claim. New `signals.invalidation_condition` column, applied live. Shown on `events/[id]/page.tsx`'s Analysis tab only (`data-testid="invalidation-condition"`), deliberately not on `SignalCard`/dashboard feed/`SignalQuickView`. Both this task's citations ("claude/229" for Part 1, "claude/229 Part D" for the Analysis-tab-only scope in Part 2) were checked and didn't verify — `claude/229` is real but unrelated (2026-09-26 feed-ranking work, "Part A" only, no "Part D" anywhere) — same fabricated-citation pattern as `claude/232`/`claude/245`. The scope restriction was kept anyway on its own merits and recorded as a real decision, D36/ADR 032. Verified: both packages' type-check clean, full backend + web test suites green (4 new/updated backend assertions), end-to-end DB→API wiring confirmed live via a real `GET /api/signals/:id` call. Live-browser (1440px/390px) confirmed no regression and correct layout via a client-side-only preview — a prod-DB write for a real-content screenshot was itself blocked by Claude Code's own shared-resource-modification guard. Full detail: `docs/brain/14_CHANGELOG.md` v0.120.0, `docs/brain/LIVE_TODO.md`.

## PHASE 96 — RSS feed roster expanded 14→25, USDA excluded on 403 evidence (2026-09-28)

Task asked to add 12 RSS feeds, claiming all were "live-verified today." A direct curl check (cheap, per session-efficiency rules) before adding found **USDA returns a hard Akamai 403**, matching a specific dated finding already recorded in the code from 2026-09-26 — the task's blanket claim didn't hold for that one URL, so it was excluded rather than added on trust. Added the other 11: 4 world-tier (Federal Reserve, ECB, Bank of England, USTR) + 7 finance-tier (Rigzone, Mining.com, gCaptain, Splash247, Hellenic Shipping News, FreightWaves, Journal of Commerce), tiers assigned by the file's existing government=world / trade-press=finance pattern. Also caught a second hardcoded feed count the task never mentioned — `packages/shared`'s `CONFIGURED_RSS_FEED_COUNT` doesn't auto-derive and needed a manual bump (14 → 25) alongside the array change. Full detail: `docs/brain/14_CHANGELOG.md` v0.119.0, `docs/brain/LIVE_TODO.md`.

## PHASE 95 — Dead 24h feed filter, severity floor 6→4, blended default sort, Anthropic usage-limit alert (2026-09-28)

Fresh task batch, no ticket number. `GET /api/signals`'s default time filter (`event_date >= 24h OR is_active = true`) was a no-op — `is_active` is true on 100% of `signals` rows with no code path ever clearing it — so the "24h default" was actually unbounded. Fixed to a real 24h cutoff. Feed visibility floor `DEFAULT_FILTERS.minSeverity` 6 → 4. Default sort now reuses the existing recency+severity blend (`relevanceRankScore`) instead of pure severity-DESC, so a stale high-severity signal can't permanently bury a fresh one — same formula `sort=relevance` already used, no new one invented. New Sentry alert (deduped) fires when `classifyEvent()` hits an Anthropic Console usage-limit/credit-exhaustion error specifically (claude/252 step 3) — separately, live-checked and confirmed the standing Anthropic usage cap has actually already cleared, ahead of its stated 2026-10-01 regain date. Full detail: `docs/brain/14_CHANGELOG.md` v0.118.0, `docs/brain/LIVE_TODO.md`.

## PHASE 94 — Concurrent-session cap enforcement gated behind `DEVICE_LIMIT_ENABLED` (2026-09-28, `8f0d991`)

The 2-device session cap (PHASE 87) turned out to be live in production with no off-switch: a direct SQL check found the `user_sessions` table already exists, meaning the migration once documented as blocked was applied without the docs catching up, and eviction has been running unconditionally. Fixed by gating the count-and-evict step (not the insert, not the stale-row cleanup) behind a new `DEVICE_LIMIT_ENABLED` flag, same opt-in pattern as `PROJECT_READY`, default disabled. Feature is entirely `apps/web` — a task instruction assuming `apps/backend` involvement didn't hold, confirmed by grep. Also declined to write a requested "claude/232" citation into the code comment — same fabricated-reference pattern already on record (PHASE 92/D34). Recorded as D35/ADR 031. Verified: full `apps/web` suite (83/83) + type-check clean on both packages; not live-browser-tested (data-correctness change, verified via SQL + unit tests per session-efficiency rules). Full detail: `docs/brain/14_CHANGELOG.md` v0.117.0, `docs/brain/LIVE_TODO.md`.

## PHASE 93 — Claude-generated signal title (2026-09-28, `43190e0`)

`classifyEvent()`'s prompt now also asks Claude for a short, natural-English `signals.title` — plain-language house style, explicitly instructed not to sound like a literal machine translation — rather than always using the raw source article's own title verbatim. Closes a real quality gap on non-English GDELT/RSS sources (stiff, comma-spaced machine-translated titles were previously shown as-is). New `sanitizeTitle()` mirrors the existing market-mechanism sanitizer; `signal-merge.ts` falls back to the raw title whenever Claude doesn't return one, and the no-Claude heuristic path is completely untouched, so nothing regresses there. No DB migration; no collector changes. 2 new tests added, full `apps/backend` suite + type-check clean. **Live-Claude title output unverified:** the account is mid-usage-cap (regains 2026-10-01) — a live test call against 2 real rows correctly fell through to the heuristic fallback instead of exercising the new prompt path. Full detail: `docs/brain/14_CHANGELOG.md` v0.116.0, `docs/brain/LIVE_TODO.md`.

## PHASE 92 — Chart attribution GDELT backfill, Phase 2 (#207/#228) (2026-09-28)

DB-first chart attribution (Phase 1) now falls back, only on a genuine zero-result miss, to a new Fastify route that searches GDELT's own historical archive for the clicked asset/window, classifies the top few candidates with the existing classifier, and writes anything confirmed relevant through the normal ingestion path (materiality gate included), tagged `is_backfilled`. A task instruction for this work cited a founder decision in a `claude/245_...md` file that turned out not to exist in this repo (same pattern as a prior `claude/232` citation) — rather than guess, the notification behavior was decided live in this session: a backfilled signal appears everywhere a normal one does, but never fires a "new signal" alert. Recorded as D34/ADR 030. **Not yet live:** the schema migration this depends on was written but blocked by Claude Code's own production-deploy safety gate (same block hit by the concurrent-session-cap migration, PHASE 87) — pending founder action. Full detail: `docs/brain/14_CHANGELOG.md` v0.115.0, `docs/brain/LIVE_TODO.md`.

## PHASE 91 — Fix `/api/prices/history` date-range pagination past PostgREST's 1000-row cap (2026-09-27, `192d569`)

Live production bug: the watchlist symbol drill-down's 1M chart was rendering up to a month stale. Root cause: PostgREST silently caps any single response at its own configured max-rows (1000) regardless of a larger requested `.limit()`, and because the query sorted ascending, the truncated response was the *oldest* 1000 rows in the 90-day window, not the newest — same bug class already fixed once in the market-impact `signal_outcomes` query (PHASE 85). Fixed by paging in 1000-row batches instead of a single capped query. The 6M/1Y/3Y/5Y ranges were confirmed unaffected — they read from a separate Yahoo-backed endpoint, not this table. Verified live against production with an authenticated session: both a checked commodity and a checked forex symbol now return their full multi-thousand-row range with the newest point current to the last few hours, not weeks stale. Full detail: `docs/brain/14_CHANGELOG.md` v0.114.0, `docs/brain/LIVE_TODO.md`.

## PHASE 90 — Economic Calendar: EIA/USDA entries + #227 magnitude line + options-IV note (2026-09-27)

Extends the already-shipped `#227` (Phases 1–2, PHASE 85/88) onto the Economic Calendar (`#86`) rather than reimplementing it. Added 8 real entries to the calendar's static JSON — EIA's Weekly Petroleum Status Report (5 releases, including the Columbus Day holiday shift) and USDA's Grain Stocks, Crop Production, and WASDE, all sourced from each institution's own public release calendar, new "Agriculture" category. Qualifying events (`Energy`/`Agriculture`) now show a per-asset historical-magnitude sentence, powered by a new asset-level `GET /api/market-impact` endpoint that reuses `#227`'s exact aggregation functions and the same `signal_outcomes` query (extracted to a shared helper, not duplicated) rather than a specific signal's data. A one-time, sourced educational note about pre/post-release options implied volatility (no invented IV number — BBR has no live options feed) sits on the Next High-Impact Event card. Verified: type-check clean, full existing test suite green and unchanged, live SQL confirms all 4 target assets clear the sample-size gate, live-browser Playwright check at 1366×900/768×1024/375×812 shows correct rendering with no overlap. Full detail: `docs/brain/14_CHANGELOG.md` v0.113.0, `docs/brain/LIVE_TODO.md`.

## PHASE 89 — Auth domain proxy: Cloudflare Worker + apps/web wiring (code shipped, not yet deployed) (2026-09-27)

New Cloudflare Worker forwards Supabase REST/Auth/Storage/Realtime traffic to the real project, rewriting the Host header, so once deployed to `auth.bluebeaconresearch.com` the Google OAuth screen and auth redirects show a BBR domain instead of the raw `*.supabase.co` project URL. CORS is restricted to BBR's real production and preview domains, never a wildcard. `apps/web`'s auth-flow clients (browser, server, email-auth, OAuth callback, middleware session check) now read the base URL through a new helper that prefers an optional `NEXT_PUBLIC_SUPABASE_AUTH_URL` and falls back to the raw project URL — so this ships with zero production behavior change; the service-role REST client stays on the raw URL regardless. Deliberately not a direct cutover, given the 2026-08-28 auth-path outage on record: the env var only gets set after the manual Cloudflare DNS/Worker, Google Cloud Console redirect-URI, and Supabase Auth allowlist steps are done independently and the full Google sign-in flow is re-verified in a preview deployment. None of those three dashboard steps, nor the live end-to-end test, were possible from this session (no Cloudflare/Google Cloud Console access). Verified: type-check and lint clean on every touched file. Full detail: `docs/brain/14_CHANGELOG.md` v0.112.0, ADR 029 in `10_DECISIONS.md`, `docs/brain/LIVE_TODO.md`.

## PHASE 88 — Market Impact Assessment: historical-pattern chart, Phase 2 of #227 (2026-09-27)

Adds a small collapsed-by-default `recharts` bar chart next to Phase 1's magnitude sentence on event detail's Affected-market chips (X-axis 1h/4h/24h/48h, Y-axis median % move for the signal's real asset), skipping any checkpoint that doesn't individually clear `MIN_SAMPLE_SIZE = 20`. No new DB query — reuses the exact `signal_outcomes` rows Phase 1 already pages in with `.range()`; a new pure `computeMarketImpactCheckpoints()` just calls the existing `computeMarketImpactMagnitude()` once per checkpoint. New `apps/web/components/signals/MarketImpactChart.tsx`, styled to match the existing `AlertRuleTrendChart.tsx`/watchlist-chart color and tooltip conventions. Chart sits behind a native `<details>/<summary>` toggle (same disclosure element already used for "why this signal" on the same page); the standing disclaimer line stays outside it, visible either way. Phase 1's sentence/logic untouched. Verified: full `apps/web` test suite green + `tsc --noEmit` clean; live SQL confirmed 6 assets clear the gate at all 4 checkpoints; live-browser (Playwright) at 1366×900/768×1024/375×812 confirmed correct labels and no overflow. Full detail: `docs/brain/14_CHANGELOG.md` v0.111.0, `docs/brain/LIVE_TODO.md`.

## PHASE 87 — Concurrent-session cap, max 2 devices per user (2026-09-27)

Fresh task, no ticket number. New `user_sessions` table records one row per login and is enforced at both login paths (password login via a new `/api/auth/register-session` route, Google OAuth inline in the existing callback route): when a user is already at 2 concurrent sessions, the oldest is evicted before the new one is recorded, and rows idle past 30 days are opportunistically cleaned up. **Accepted limitation:** eviction only removes the bookkeeping row — it cannot force-revoke the JWT that session already holds (BBR stores no raw tokens server-side), so an evicted session keeps working until its access token's natural ~1h expiry, per Supabase's own documented (non-fabricated) session-revocation behavior. **Not yet live:** the migration was written but blocked from being applied to the production database by Claude Code's own deploy-safety gate this session — founder action needed to apply it (SQL editor/CLI) before the cap actually takes effect. Verified: 6 new unit assertions (including a direct "3rd login evicts the 1st" case) + type-check clean; not live-browser-tested (no UI change) and not DB-verified (table doesn't exist live yet). Full detail: `docs/brain/14_CHANGELOG.md` v0.110.0, `docs/brain/04_DATABASE.md` Table 18e, `docs/brain/16_MIGRATION_CHECKLIST.md`.

## PHASE 86 — Chart attribution revision: 10 results, broader relevance floor, non-causal copy (2026-09-27)

`apps/web` only. Revision of the already-shipped PHASE 83 chart attribution feature — the scoring algorithm is untouched; only how many results show and the framing changed. Now returns up to 10 dated candidates instead of 3, and qualifies them by same-asset-OR-same-region-as-the-clicked-instrument rather than a minimum score, so a real same-region high-severity event in the 7-day window no longer gets silently hidden just because it didn't also match on direction or recency. Copy reframed throughout to stop implying any one item is "the" cause: the hover hint now reads "What happened around this time," and the results list gets a new header line — "News from the 7 days before this move, shown by severity — not a claim that any single one caused it." Each result now also shows its severity. The existing non-causal disclaimer beneath the list, and the no-match fallback message, are both unchanged. Verified: type-check and lint clean; a direct SQL replication of both the old and new logic against a real production signal confirmed the new version returns more results (10 vs. 3) from the same qualifying candidate set; live-browser confirmed the feature at three widths including mobile. Full detail: `docs/brain/14_CHANGELOG.md` v0.109.0.

## PHASE 85 — Market Impact Assessment: real historical magnitude + time-horizon (2026-09-26)

Affected-market chips on event detail previously showed only a predicted direction, with no sense of how big or how fast that kind of move typically is. Each chip now gets a real line underneath, computed from the 12,483-row `signal_outcomes` table (no new table): "Events like this have historically moved {asset} by ~{median}% within 24h, based on {n} tracked BBR signals," plus a "played out within hours / within a day / multi-day" line, both gated at the same `MIN_SAMPLE_SIZE = 20` threshold `/v1/accuracy` already uses. Below the gate: "Not enough tracked history yet" for most assets, or a sourced Dai, Dai & Zhou (2025) grain-volatility citation specifically for WHEAT/CORN — no invented percentage. Uses the median, not the mean, of the historical move size: checked the real distribution first and found a consistent right skew (a few large moves inflate the mean; e.g. WHEAT's 48h mean move is nearly double its median), so the median was the deliberate, evidence-based choice, not a default. Caught and fixed a real undercounting bug during verification — an early version fetched outcome rows without pagination and silently truncated at the database layer's row cap, undercounting every asset; fixed by paging through the same way the accuracy endpoint already does for this same table. New standing disclaimer line: "Historical pattern only — not a prediction or investment advice." Audited for a hardcoded default-asset list shown regardless of the real signal — none found. Verified: full `apps/web` test suite green, type-check clean, and the real production numbers (USOIL ≈0.97%/1,232 signals, WHEAT ≈0.98%/263 signals, both "multi-day") checked directly against the database before shipping. Live-browser confirmed the feature at desktop and mobile widths on three real signals, including both the working case and the not-enough-history fallback; the grain-citation fallback was verified in tests only, not yet seen live (no current live WHEAT/CORN signal falls below the gate). Full detail: `docs/brain/14_CHANGELOG.md` v0.108.0.

## PHASE 84 — /map "0 total" fix: missing route guard, SUPABASE_SECRET_KEY fallback, ingestion cadence (2026-09-26)

Live `/map` showed "0 total" under every filter for logged-out visitors. Root cause: `apps/web/proxy.ts`'s `PROTECTED` route list was missing `/map` — every other dashboard-tier page requires a session, `/map` didn't, so an unauthenticated visitor loaded the page shell but `/api/signals` (which has always required `user` in production) silently returned nothing. Fixed by adding `/map` to `PROTECTED`. Confirmed via a real authenticated request (hand-built `@supabase/ssr` session cookie from the standing test account) that logged-in access was already fully correct (`total: 2961`, matching the live DB) — the RLS/service-key gap investigated alongside this was real but not the cause of the reported symptom. Separately fixed: Vercel's Supabase key is named `SUPABASE_SECRET_KEY` (newer naming), not the `SUPABASE_SERVICE_ROLE_KEY` name 4 `apps/web` call sites read with no fallback — added the fallback (same pattern as the existing `GNEWS_API_KEY`/`NEWS_API_KEY` fallback) rather than renaming anything on Vercel, since Railway still uses the old name. Did not add an anon RLS policy on `signals` for `/map` — the only existing public-facing signal view (the homepage) shows one curated signal + a count, not the full dataset; making the map itself public is a product decision, left for a founder call. Also fixed the ingestion-delayed banner false-alarming for the back half of every real cycle: three places assumed a 15-min cadence when production has run on 30 min for a while — the backend now self-reports the real interval (parsed from `INGESTION_INTERVAL_CRON`) instead of hardcoding it. Added `data-testid="map-signal-count"`. Verified: `tsc --noEmit` clean; local dev confirms the redirect and authenticated access; live-browser at desktop + mobile widths confirms the map renders real signals and the banner no longer false-alarms. Full detail: `docs/brain/14_CHANGELOG.md` v0.107.0.

## PHASE 83 — Chart attribution: "why did this happen" (#207/#228, Phase 1) (2026-09-26)

`apps/web` only. New `GET /api/signals/attribution` (no Fastify route — same reasoning as the alerts/rule-stats route: the frontend never calls Fastify `/v1/*` for this kind of thing) scores signals in the 7-day window before a chart point (asset match + direction match + recency decay + severity) and returns up to 3 ranked results; an asset match alone never qualifies on its own. DB-only heuristic — no external news search, no Anthropic/LLM call, explicitly Phase 1. The watchlist symbol page's price chart gained a hover/tap-to-click affordance on each point (`data-testid="chart-attribution-trigger"`) that calls the new endpoint and shows up to 3 results with a fixed "not a claim this caused the move" framing note, or an explicit no-match message. First-use explanatory banner reuses the existing `bbr_hint_seen_*` localStorage pattern rather than the Driver.js-based hint system. Verified live (Playwright, standing test account) at desktop and mobile widths — trigger, results, framing note, close button, and first-use banner all confirmed working; the true empty-results case was verified by threshold-math inspection, not observed live. Full detail: `docs/brain/14_CHANGELOG.md` v0.106.0.

## PHASE 82 — Site-wide legal disclaimer footer (2026-09-26)

`apps/web` only. New `LegalDisclaimerFooter` component renders the standing not-investment-advice / not-a-registered-adviser disclaimer, styled to match the existing `/status`/`/accuracy` footer treatment. Mounted on every page under the `(dashboard)` route group (via the shared layout) and directly on `/status` + `/accuracy`, the only two pages using `PublicHeader` — no shared public layout exists outside `(dashboard)` to route through instead. Verified: type-check + build clean; live-checked at mobile and desktop widths on the standing test account. Full detail: `docs/brain/14_CHANGELOG.md` v0.105.0.

## PHASE 81 — Map cluster/point clicks wired to Intelligence Stream, fake Tension Index dropped (2026-09-26, `73bcd34`)

`apps/web` only. Clicking a map cluster now populates the Intelligence Stream sidebar with every signal in it and nudges the zoom-in target toward a more balanced split; clicking a single point does the same for just that signal. Added a "SHOW ALL" control to clear back to the normal feed. Could not fully verify the cluster-zoom-refinement path live — the underlying MapLibre cluster-inspection calls hang in this dev environment (pre-existing, not introduced here); flagged in `LIVE_TODO.md`. Checked the event-detail page's Map tab for a suspected mount-hidden bug — not present, no change needed. Also replaced the fabricated 0-99 "Global Tension Index" score (a keyword-regex-guessed formula) with a real count of active severity-8+ signals. Full detail: `docs/brain/14_CHANGELOG.md` v0.104.0.

## PHASE 80 — Backfill: cap stale heuristic-classified severity scores (2026-09-26, `314a501`)

`supabase/migrations` only, #240. The 2026-09-12 heuristic severity-6 cap was never backfilled to existing rows — 462 `signals` rows still had `severity > 6` (400 also `is_breaking`). Backfilled and verified 0 remaining. `raw_events` has no equivalent score column. Full detail: `docs/brain/14_CHANGELOG.md` v0.103.0.

## PHASE 79 — RSS feed roster: EIA added, UN News/USDA evaluated and rejected (2026-09-26, `b44088d`)

`apps/backend` + `packages/shared` only. Added **EIA Press Releases** as a new `world`-tier RSS feed — real-fetch verified live (HTTP 200, 11 items, including a real "Strait of Hormuz" oil-forecast headline). Two other candidates were evaluated and deliberately **not** added, each confirmed dead by an actual fetch rather than assumed from an old note: **UN News** still can't be decoded by the collector's RSS parser (server unconditionally gzips its response, the same failure that got this feed removed back on 2026-08-28); **USDA Latest News** hard-blocks every request with a bot-fingerprinting 403 (Akamai), unrelated to headers. **OFAC/Treasury** sanctions RSS wasn't attempted — retired 2026-01-31, no replacement exists. Configured-feed count 13 → 14. Also corrected stale mentions of "UN News" and "Reuters" as working feeds in this doc, `docs/brain/08_CURRENT_STATUS.md`, and the authoritative ingestion doc — neither has actually been configured for weeks. Full detail: `docs/brain/14_CHANGELOG.md` v0.102.0, `docs/brain/LIVE_TODO.md`.

---

## PHASE 78 — Severity-primary feed ranking, skeleton loaders, breadcrumbs, country flags, trimmed drawer (2026-09-26, `20e0050`)

`apps/web` only, combined batch: claude/229 Part A, claude/230 (Tasks 1/5/9/10), claude/226 (Tasks 1/2). The Intelligence Feed's default sort was quietly recency-first, not severity-first as its own code comment claimed — fixed, and the visibility floor raised to severity 6 (low-severity noise like "gold IRA"/"corn breeding" stories no longer shows at all, not just ranked lower). Added a numeric severity badge to the dashboard hero card. Added shaped skeleton loaders to 5 real gaps (event detail, settings, watchlist drill-down chart/signals, watchlist sparkline) beyond the one page named in the brief. New shared `Breadcrumbs` component on all 10 `(dashboard)` pages; fixed a real layout bug it exposed on the event-detail page (content was rendering underneath the fixed header). New country-flag-emoji lookup applied to the event-detail header and the live dashboard country displays — the originally-named `SignalCard.tsx` turned out to be unused dead code, so the fix was extended to where the feature is actually visible. Trimmed the quick-view drawer to a fixed 6-section order, dropping filler (novelty, GPR-fallback prose, direction summary) it had been pulling in from the full shared market-impact component. Verified: full type-check + test suite + build clean; live-browser pass at 390px/1440px across 6 pages. Full detail: `docs/brain/14_CHANGELOG.md` v0.101.0, `docs/brain/LIVE_TODO.md`.

---

## PHASE 77 — Ingestion pipeline cleanup: heuristic false positives, reconciliation waste, RSS mislabel, GDELT limit (2026-09-26, `3d5e244`)

`apps/backend` only, five fixes from claude/237. Heuristic-fallback classifier (used only when the real Claude API is down) no longer flags bare "gold"/"corn" as commodity signals without real market context — two production false positives ("gold IRA", "corn breeding") motivated this; the real Claude-based materiality gate is untouched. `reconciliation.ts` no longer re-asks Claude about a `raw_events` row it already rejected once — new nullable `materiality_checked_at` column stops the previous every-30-min-for-12h repeat loop (confirmed: 23 repeat calls per rejected article, 251 Claude calls in one day almost entirely repeats). RSS collector was mislabeling its own rows with GNews's `source` value (`newsapi`) — now writes `rss`; the cross-source dedup check that relied on the shared value was updated to keep working. GDELT's `maxrecords` raised 50 → 250 (their documented max, free). Temporary per-feed RSS yield diagnostic added (removed after 24-48h) — early data already shows most feeds (not only finance-tier) returning ~100% "too old" items per cycle; needs the full window to conclude. Verified live against `evavcgfmemwryggdkjmx`: schema changes confirmed, stamping confirmed working end-to-end on a live post-deploy rejection cycle, no new runtime errors. Full detail: `docs/brain/14_CHANGELOG.md` v0.100.0, `docs/brain/LIVE_TODO.md`.

---

## PHASE 76 — Event-detail Timeline + Related Events, tightened signal merge (2026-09-25, `d67ae2b`)

`apps/backend` + `apps/web`. Two existing merge mechanisms confirmed (`title-prefilter.ts` exact-title pre-classification skip, `signal-merge.ts` post-classification Jaccard-on-summary merge — `novelty-hint.ts` is not a merge trigger, only a classification input). `signal-merge.ts`'s `SIMILARITY_THRESHOLD` lowered 0.55 → 0.33 after a real missed merge (two "US strikes Iranian oil tankers" signals scored 0.333); evidence-checked against a live 4,343-pair sample so the lowered threshold doesn't collide with real false positives — it did at the raw threshold (two unrelated low-materiality signals sharing only "no geopolitical or financial market implications" boilerplate also scored 0.333), fixed by stopwording that boilerplate rather than raising the threshold. No Anthropic API call added to the matching path. `/api/signals/:id` gains an oldest-first `sources[]` with `domain` (renamed "timeline" tab) and new `relatedEvents[]` (same country + overlapping commodity, placeholder 7-day window anchored to the event's own date, reinforcing/conflicting/mixed label — new "related events" tab). Both new thresholds are explicit placeholders. Full detail: `docs/brain/14_CHANGELOG.md` v0.99.0, `docs/brain/LIVE_TODO.md`.

---

## PHASE 75 — Calendar export, map recenter, dashboard price chips (2026-09-25, `a8bace3`)

`apps/web` only, three independent new features. Calendar: "Export to Calendar" downloads the currently filtered/visible events as a one-time `.ics` file (client-side RFC5545 generation, no new endpoint, no library). Map: recenter control next to the existing zoom buttons, using the page's existing `map.easeTo()` camera method; shown on both mobile and desktop (zoom stays mobile-only). Dashboard: small 24h price-move chip on every Recent Signal Stream row, reusing the existing `/api/prices` lookup. `tsc --noEmit` clean; full test suite passes; Playwright-verified at 375px and desktop (chips render with no layout regression; recenter returns to the exact default view after a real pan+zoom at both widths; exported `.ics` hand-inspected as valid and correctly filtered). Full detail: `docs/brain/14_CHANGELOG.md` v0.98.0, `docs/brain/LIVE_TODO.md`.

---

## PHASE 74 — Alerts: 14-day per-rule match-trend chart (2026-09-25, `f019cb9`)

`apps/web` only. Small trend chart under each rule's name on `/alerts` — real matched-signal counts per day, fixed 14-day window, "N matches this week" summary. New `GET /api/alerts/rule-stats` runs two lightweight (column-only, not full-record) `alerts_sent` aggregation queries rather than the page's existing capped 100-row match fetch, deduped by signal so multi-channel deliveries of one signal count once. Rules with fewer than 3 all-time matches or under 7 days old show "Not enough history yet" instead of a near-empty chart. Confirmed the Fastify `/v1/alerts` routes are unused by the frontend before adding anything — the aggregation follows the existing Next.js/RLS pattern instead. Full detail: `docs/brain/14_CHANGELOG.md` v0.97.0, `docs/brain/LIVE_TODO.md`.

---

## PHASE 73 — Calendar day-strip filter (2026-09-25, `82257fc`)

`apps/web` only. `/calendar`'s "This Week" section could show "No events in this range" while real events sat in "Upcoming" just past the Mon-Sun window boundary. Added a 7-button day strip above the event list, built from the same `getWeekRangeUTC()` boundary "This Week" already uses (no second week-boundary definition); tapping a day filters the already-loaded event list to that date (This Week/Upcoming replaced by one "Events on <date>" section), tapping the active day again or "Show all" restores the normal split. No new backend query. Full detail: `docs/brain/14_CHANGELOG.md` v0.96.0, `docs/brain/LIVE_TODO.md`.

---

## PHASE 72 — Homepage headline replaced (2026-09-25, pending commit)

`apps/web` only, copy-only. Hero headline changed from "High-fidelity geopolitical intelligence → actionable trading signals." to "Geopolitical intelligence for markets that matter." — this old phrase had been flagged live in `docs/brain/LIVE_TODO.md` despite being previously reported as rejected. Root-layout SEO meta description updated to match; the homepage's own separate page-level meta description was already different and untouched. Subtext line under the headline unchanged. Full detail: `docs/brain/14_CHANGELOG.md` v0.95.0, `docs/brain/LIVE_TODO.md`.

---

## PHASE 71 — #202/#203/#204/#205/#206/#199, SIX INDEPENDENT MOBILE-POLISH FIXES (2026-09-25, `0701bf8`)

`apps/web` only. Six small, unrelated fixes: **#202** labeled the event-detail predicted-direction chip vs. the live price-move sentence beside it ("Predicted" / "Since signal:") so the two no longer read as contradicting each other — they can legitimately disagree, that's the point of tracking accuracy. **#203** restyled the `/alerts` Feed/Watchlist/Lab row from pill/tab styling (which promised in-page filtering it didn't do) to plain breadcrumb-style nav links — it still just navigates to the 3 other pages. **#204** added a mobile-only "Swipe →" hint to `/backtesting`'s Popular Simulations row, which cut off at the screen edge at 375px with no affordance. **#205** added a text label (Weak/Fair/Strong) under signup's password-strength bar, using its existing computed score. **#206 (row-crowding half only)** fixed `/status` subsystem rows sitting flush against their status badge when detail text wrapped to 2 lines at 375px — badge now drops to its own line below `sm:`; the separate uptime-sparkline idea is still open. **#199** removed a dead `/onboarding/welcome-demo.gif` reference that fired a console 404 on every Replay Tour open — the graceful fallback text was already correct, just reached via a failed request; now reached directly.

**Verified:** `tsc --noEmit` clean; unit tests (`CommodityChip`, `MarketImpactAssessment`) pass. No live-browser walkthrough — not required per the token-discipline Playwright carve-out (none of these six are visual/rendering bugs). Full detail: `docs/brain/14_CHANGELOG.md` v0.94.0, `docs/brain/LIVE_TODO.md`.

---

## PHASE 70 — #186 `/WATCHLIST` MOBILE FAB-OVERLAP FIX + PICKER COLLAPSE (2026-09-25, `58720a8`)

`apps/web` only. The mobile re-verification pass's real finding: `WatchlistClient.tsx`'s floating "+" (`position:fixed`) visually overlapped scrolling commodity cards on mobile. Fixed by removing the FAB on mobile (kept on desktop) and adding a header "+ Add Asset" button next to the page title, both breakpoints, 44px touch target, matching the Stitch mock's placement. Also collapsed 3 overlapping ways to add an asset (My Commodities/Show All toggle, ADD COMMODITY dropdown, per-category chips) down to just the dropdown, which already covered commodities and forex.

**Verified:** Playwright at 375px (no scroll-position overlap, full add/remove round trip, button measured 44px tall) and 1440px (desktop FAB + header button both present, single picker only). `tsc --noEmit` clean. Full detail: `docs/brain/14_CHANGELOG.md` v0.93.0, `docs/brain/LIVE_TODO.md`.

---

## PHASE 69 — #186 PHASE 6: 768PX TABLET PASS CLOSED, REAL OVERFLOW ON 6 PAGES FIXED (2026-09-24, `e1b0942`)

`apps/web` only. Swept 22 of 23 verifiable routes at 768px (onboarding excluded per standing policy). Found one shared bug on 6 pages: `backtesting`/`settings`/`watchlist`/`watchlist/[symbol]` each built a redundant `md:fixed` wrapper reserving an unjustified `right-[260px]` gap with no matching content — the shared layout already handles the sidebar offset correctly. `alerts`/`calendar` made the same mistake via `md:mr-[260px]`; `alerts` also doubled its left margin. Invisible at 1440px, but left as little as ~190px real width at 768px — also explains why `calendar`'s table appeared to need 777px of internal scroll (container was pathological, not the table). Fixed all 6; also repositioned `watchlist`'s floating "+" button (was anchored to the old dead space) and widened `alerts`' source-citation link's tablet-tier max-width. One near-miss caught pre-ship: a copy-pasted `md:mt-0` would have broken `alerts`' `TopBar` clearance at desktop (it stays normal-flow, unlike the other 4 pages) — caught by checking `TopBar.tsx`'s actual positioning first.

**Verified:** `tsc --noEmit` clean; all 6 pages re-checked at 375/768/1440px, 0px overflow at 768px, no desktop regression. Full detail: `docs/brain/14_CHANGELOG.md` v0.91.0, `docs/brain/LIVE_TODO.md`.

---

## PHASE 68 — #186 BUTTON/LINK PARITY AUDIT: 3 DESKTOP-ONLY CONTROLS FIXED ON MOBILE (2026-09-24, `38dfe8b`)

`apps/web` only. Founder pivot away from Stitch-mock comparison: verify every interactive control on **desktop** also exists and works on **mobile** — parity, not redesign. Grepped every Tailwind responsive-hide instance (`hidden md:/lg:/sm:`, 16 total app-wide) and traced each to source. 4 real gaps found, 3 fixed: Replay Tour had no mobile trigger (added to `Sidebar.tsx`'s mobile drawer), the map's tension-index explainer tooltip was desktop-only (added to `MobileTensionSheet.tsx`), and `MediaImpactTag` + source-confirmation badge were hidden on mobile dashboard stream rows despite being available on desktop (un-hid both, added `flex-wrap` so the badge drops to its own line instead of overflowing on narrow screens). The 4th — a Quick View modal replaced by full navigation on mobile — was flagged as a design call rather than auto-fixed. Also corrected a prior-session mistake: the map's Kinetic/Cyber/Diplomatic tension breakdown was reported as "needs building" when it was already shipped, just behind a tap-to-expand sheet that pass hadn't opened.

**Verified:** `tsc --noEmit` clean; all 3 fixes tested by live interaction, not just presence; desktop equivalence confirmed by computed style at 1440px. Full diagnosis, the disambiguation gotcha (two elements sharing one `aria-label`), and the stale-dev-server snag (confirmed via direct `fetch()` diff, one restart fixed it): `docs/brain/14_CHANGELOG.md` v0.90.0, `docs/brain/LIVE_TODO.md`.

---

## PHASE 67 — DAY MODE DEAD-CONTROL REMOVAL, SETTINGS > APPEARANCE (2026-09-24, `f2d0d6d`)

`apps/web` only, `app/(dashboard)/settings/page.tsx`. Founder reported clicking "Day Mode" in Settings > Appearance did nothing — no class or color change. Root cause: `useTheme()` (`next-themes`) was called with no `<ThemeProvider>` mounted anywhere in the app, so it fell back to a no-op stub — `setTheme("light")` did nothing, and the card's own `theme === "light"` selected-state check was permanently false too. `app/layout.tsx` also hardcodes the dark theme on `<html>`/`<body>` independent of any state.

A deeper check found real light mode isn't a small fix either: `globals.css` has a complete, unused `[data-theme="light"]` CSS-variable block, but `tailwind.config.ts`'s hardcoded-hex "STITCH GENERATED EXACT TOKENS" color block — the classes the app's markup actually uses (`bg-surface-container`, `text-on-surface`, etc. across ~50 files) — is fully disconnected from it. Building real light mode would mean re-pointing Tailwind color classes app-wide, not a settings-page fix.

**Decision (founder, 2026-09-24 — see D31 / ADR 027):** remove the dead "Day Mode" card rather than build light mode out. Appearance now shows a single static, always-selected "Trader (Default)" card; `useTheme` import removed from the page. Backlog C4 marked rejected in `09_BACKLOG.md`.

**Verified:** `tsc --noEmit` clean. Live-browser-checked (UI-interaction-bug exception) — signed into the standing test account, confirmed only the one real theme card renders, always selected, no dead option, no console errors. Full detail: `docs/brain/LIVE_TODO.md`, `docs/brain/14_CHANGELOG.md` v0.88.0.

---

## PHASE 68 — REMAINING SENTINEL/AI-TOOL BRANDING REMOVED (2026-09-24, `3526000`)

`apps/web` only, copy/branding-only, D29/ADR 025 enforcement (no new decision — the "never call it an AI tool"/no-Sentinel exclusion already existed). 3 remaining instances: dashboard right-sidebar "SENTINEL" widget → "SYSTEM STATUS", "Autonomous monitoring active..." copy rewritten, hardcoded always-"Operational" status line removed (fabricated — the page's real `IngestionStatusBanner` already covers this honestly); `events/[id]/page.tsx`'s "Configure Sentinel Alert Threshold" modal title → "Configure Alert Threshold" (matches the separately-fixed `alerts/page.tsx` instance); `TopBar.tsx`'s loading-state fallback name/email ("Terminal Sentinel" / "sentinel@bluebeacon.com") → neutral "Account" / blank. A second, independent session fixed the same `events/[id]` modal and a different TopBar fallback — reconciled to keep this result; see `docs/brain/LIVE_TODO.md`. `proxy.ts:160`'s "sentinel" code comment (a CS sentinel value, unrelated) left alone. Docs corrected: `01_PRODUCT.md`, `07_DESIGN_SYSTEM.md`, `06_COMPONENTS.md` no longer describe "Terminal Sentinel v2.4.0-STABLE" as current branding. Full detail: `docs/brain/LIVE_TODO.md` "Closed, verified".

## PHASE 65 — #188 CLASSIFIER-EXTRACTION COUNTRY FIX (2026-09-24, `50ff7cf`)

`apps/backend` only. Follow-up to the Phase 1/2 investigation (`claude/188_...md` §3): GDELT-sourced signals were showing the publishing outlet's country as if it were the event's location — GDELT's DOC 2.0 `sourcecountry` field is the country of the outlet reporting the story, not where the event happened, but `gdelt-collector.ts` was writing it straight into the signal's displayed `country` and using it to place the map pin.

Fix: `classifyEvent()` (`claude.service.ts`) now also returns a `country` field — the specific country Claude judges the event to have physically happened in, read from the article text, sanitized by a new `sanitizeCountry()` (free text, not an enum). `geo-resolver.ts`'s `resolveGeoCoords()` gained a 4th parameter and now prioritizes title chokepoint keywords → classifier country → raw source-country fallback → region bucket → global jitter (previously: title → source-country → region → global, with no classifier input at all). `gdelt-collector.ts` (the actual bug), `rss-collector.ts` and `gnews-collector.ts` (both already always passed `country: null` here since neither source carries a per-article country — now use the classifier's real read instead of hardcoding "Global"), and `reconciliation.ts` (recovers orphaned `raw_events` from any source, so the same GDELT-sourcecountry bug reached it too) were all updated.

**`acled-collector.ts` deliberately left unchanged** — its `country`/`latitude`/`longitude` are real per-incident ACLED data, not an outlet's country, so routing it through the classifier's guess would be a regression. This matches a conclusion this codebase already reached once before for lat/lng geocoding specifically (v0.30.0 below: "`acled-collector.ts` checked and confirmed already correct... left untouched").

No DB migration — same `signals.country`/`lat`/`lng` columns, just a different value winning at write time. Docs corrected in the same commit: `16_DATA_PIPELINE.md` §2.1 previously described a CSV Event Export pipeline (`ActionGeo_*`, Goldstein scale, `lastupdate.txt`) that doesn't match `gdelt-collector.ts`'s actual DOC 2.0 "artlist" JSON API — replaced with the real field list (`url, title, seendate, socialimage, domain, language, sourcecountry`). `18_AI_ENGINE.md` §2 documents the new `country` field in the classification prompt/schema. Full detail: `docs/brain/LIVE_TODO.md`, `docs/brain/14_CHANGELOG.md` v0.87.0.

## PHASE 66 — ALERTS "BUILT FROM [object Object]" BUG FIXED (2026-09-24)

`apps/web/app/api/alerts/recent/route.ts` — the "Built from" source citation on `/alerts` match cards rendered the literal text "[object Object]" instead of a source name for any match whose underlying `raw_events.raw_data.source` came from an object-shaped collector (NewsAPI/GNews write `{id, name, url, country}`; others write a plain string). The route's `sourceLabel` build used `raw_data.source ?? raw_data.domain`, which picked the truthy object over the intended string. Reproduced and confirmed fixed on the standing test account, rule "News — Middle East — Severity 6+" — full trace in `docs/brain/LIVE_TODO.md` / `docs/brain/14_CHANGELOG.md` v0.87.1. Not a one-off: 426 of 519 non-null `raw_data.source` rows in production are object-shaped.

---

## PHASE 64 — #186 PHASE 7: READABILITY REGRESSIONS FOUND, DOCS ONLY, NOTHING SHIPPED (2026-09-24)

Docs only — no code shipped this phase. Founder pushed back on PHASE 63's `/dashboard` fix by pasting a direct screenshot comparison against the Stitch mock; the comparison showed the "fixed" (non-overflowing) row was visually near-useless — headlines truncate to ~8-10 characters. Correcting the record: PHASE 63's `/dashboard` claim should not have been read as "done."

An attempted fix (`line-clamp-2` on the headline + a mobile-only region chip) was written, tested live, and **reverted** — confirmed via `getComputedStyle`/`getBoundingClientRect` (not a stale dev-server issue) that the headline box was genuinely 2 lines tall but only 59px wide, because the region chip added more competing content to the same crowded line rather than freeing room. Real fix needs the headline on its own full-width line (`flex-col` restructure), not a wrap-in-place tweak — documented precisely in `docs/brain/LIVE_TODO.md` so the next session doesn't retry the same approach.

Applying the same harder look elsewhere found two more real, previously-missed bugs: `/alerts`' own rule names truncate identically ("News — Middle East — Severity 6+" → "News ..."), and `/calendar`'s event table shows Date/Time/Country by default with the event name (the actually-important column) scrolled off-screen.

Separately, all 14 Stitch mocks were opened and visually compared against live pages for the first time this session (previously relied on a prior session's summary) — cross-checked against `21_PROJECT_BRIEFING.md`'s positioning, pricing, and competitor table. Most pages match well; three specific, business-grounded UI additions are recommended (not yet approved): a per-row price-impact chip on `/dashboard`, a match-count sparkline on `/alerts`, and a day-picker strip on `/calendar`. Explicitly rejected: the mock's fabricated stats/AI branding (already covered by D29) plus anything that reads as "competing with WorldMonitor on breadth" rather than reinforcing BBR's named differentiators (personalized alerts, backtesting, price).

New standing rule: **D30/ADR 026** — mobile UI verification requires a nested-overflow DOM walk *and* visual inspection of a real screenshot; a passing size check does not mean a screen is readable.

Full detail, exact diagnosis, and the complete per-page Stitch-comparison table: `docs/brain/LIVE_TODO.md` and `docs/brain/HANDOFF_186_PHASE6.md`.

---

## PHASE 63 — #186: REAL OVERFLOW BUGS FOUND AFTER FOUNDER REPORT, VERIFICATION METHOD FIXED (2026-09-23)

`apps/web` only, `className`-only. Founder reported still seeing horizontal-scroll issues on `localhost:3100` despite PHASE 59-62's "0px overflow" claims. Investigated with real screenshots (not just JS metrics) and found the gap: **every prior phase's overflow check used only `document.documentElement.scrollWidth`, which cannot see a real, spec-defined CSS quirk** — any container with `overflow-y: auto` (the main scroll wrapper on 7+ pages) auto-computes `overflow-x: auto` too, creating an invisible nested scroll region.

**Two real bugs found and fixed, both pre-existing (confirmed via `git log`, neither caused by this session's earlier tap-target commits):**
1. `/dashboard`'s feed rows — up to 150px of content (including the trailing "go to event" chevron) pushed off-screen, reachable only by an undiscoverable swipe inside one row, because the headline `<div>` had no `min-w-0` and couldn't shrink. Fixed with `min-w-0 truncate` on the headline, hid two supplementary badges (`MediaImpactTag`, source-confirmation) on mobile (both remain fully visible on the event's own detail page — nothing deleted), and tightened row spacing. Also fixed in the same investigation: `FilterBar.tsx`'s non-stacked field layout (dashboard-only) never stacked label-above-control on mobile — now does, matching the pattern `/map`'s sidebar already used safely.
2. `/settings`'s section tabs — `TABS` has 5 entries but PHASE 61's tap-target pass only ever measured the 4 visible at 360px; `DATA` was already off-screen. Fixed with `overflow-x-auto` + `shrink-0` per tab, the same intentional horizontal-scroll-region pattern already used by `/accuracy` and `/calendar`'s data tables.

**Full 24-page re-sweep with the corrected method** (walks every element, not just the document): clean everywhere else — the only other hits were `/accuracy`'s and `/calendar`'s own tables, confirmed as the correct, intentional mobile-table pattern, not bugs. Verified per the new two-check standard (size AND interaction): dashboard's buttons/select still fire correctly, settings' tabs still switch content, both re-confirmed pixel-identical on desktop. `tsc --noEmit` clean.

**Process fix:** `09_BACKLOG.md`'s manual pre-merge checklist now requires the nested-overflow walk, not just the document-level check, for all future #186 phases.

---

## PHASE 62 — #186 PHASE 5B (TAP-TARGET): PER-PAGE DENSE CONTROLS, SWEEP FULLY CLOSED (2026-09-23)

`apps/web` only, 16 files, all `className`/CSS-only. Closes the ~13-item deferred list from PHASE 61. One shared fix (`lib/utils.ts`'s `SELECT_CLASSES` constant) cleared every filter `<select>` across 5 pages at once. Per-page: dashboard (desk buttons, My Feed toggle), alerts (nav buttons, New Alert Rule), watchlist (commodity chips, remove buttons, Force Refresh), calendar (UTC/Local), `/watchlist/[symbol]` (back button, chart-range buttons), `/backtesting` (horizon buttons), `/settings` (section tabs), `/help` (Send Feedback), admin (back links, service-status tabs/Load data). `/map`'s MapLibre zoom controls fixed via a mobile-scoped CSS override (not touching library internals) — desktop untouched since they're already desktop-hidden by design.

**New verification standard applied this pass** (founder instruction, mid-session): every fix checked two ways — size AND an actual interaction (click/select and confirm the resulting state change), not size alone. Two elements were deliberately left un-fixed after investigation: a Driver.js onboarding-hint beacon (third-party, transient, self-dismissing) and MapLibre's own attribution link (required third-party attribution).

**Hit and resolved a real dev-environment issue mid-pass:** after editing all 16 files, several pages served stale pre-edit markup (one, `/backtesting`, threw a hydration-mismatch error on every load) even on hard reload — root-caused to Turbopack returning `304 Not Modified` for changed files' JS chunks on a **freshly-started** server (not the earlier orphaned-process issue — this was a fresh restart still missing some file-watch events). Fixed by killing the server, clearing `.next/cache/{webpack,turbopack}`, and restarting; confirmed resolved via `read_network_requests` (chunks recompiled) and a flat console-error count across repeat navigations. Full detail: `docs/brain/LIVE_TODO.md`.

`tsc --noEmit` clean. **#186 Phase 5b (tap-target sweep) is now fully closed** — all 24 pages, shared components and per-page dense controls alike.

---

## PHASE 61 — #186 PHASE 5B (TAP-TARGET): SHARED-COMPONENT FIXES + FULL 24-PAGE DISCOVERY SWEEP (2026-09-23)

`apps/web` only. Ran the 44×44 JS-snippet sweep (from the handoff) across all 23 remaining pages at 360px, corrected to exclude off-canvas elements (the first pass falsely flagged the closed mobile sidebar drawer's links — they're `translate`d off-canvas, not `display:none`, so they report real but unreachable bounding-box sizes). Found violations on ~20 of 24 pages. Founder scoped this pass to the shared components that clear the most pages per fix:

- `TopBar.tsx` notification bell + avatar (24×30, 32×32 → 44×44 hit area on every authenticated page) — restructured so the unread-badge dot stays anchored to the icon and the visible avatar size is unchanged; verified correct at 360px and reverting exactly at 1440px.
- `PublicHeader.tsx` logo link (17×20 → 44px tall on `/status`/`/accuracy`).
- 5 auth pages (login/signup/verify/forgot-password/reset-password): password eye-toggle buttons, "Forgot password?" link, "Resend email"/"Send reset link" CTA buttons.

Deliberately left alone: "Sign up"/"Sign in"-style links embedded in a sentence (WCAG 2.5.5 exempts inline text links from the 44×44 minimum).

**Deferred, not forgotten:** ~13 per-page dense controls (filter `<select>`s, desk-toggle buttons, commodity chips, range-window buttons, etc.) across dashboard/alerts/watchlist/calendar/watchlist-symbol/map/backtesting/settings/help/admin — full itemized list in `docs/brain/LIVE_TODO.md`. All 24 routes reconfirmed 0px horizontal overflow — no new overflow regressions. `tsc --noEmit` clean.

---

## PHASE 60 — #186 PHASE 5B (TAP-TARGET): HOMEPAGE FOOTER LINKS FIXED TO 44×44PX (2026-09-23)

`apps/web/app/page.tsx` only, `className`-only. Continuation of PHASE 59's paused tap-target work. The handoff document claimed the footer's shared className occurred 9 times; re-counted at session start and found **10** — the `/terms` link carries the same string as a prefix of a longer className, undercounted by a naive `grep -c`. Fixed all 10 with `min-h-[44px]` (plus `inline-flex items-center` on the 9 simple links). Verified live in-browser: all 10 links measured 44px tall at 360px (were 15px), 0px horizontal overflow at 360px and 1440px, no visual regression on desktop, `tsc --noEmit` clean.

**Environment note, not a product bug:** verification was initially blocked by a stale orphaned `next dev` process (leftover from the prior session) whose file watcher had stopped picking up edits — confirmed via both live DOM measurement and a raw `curl` of its server HTML. Killed and restarted; fix then verified correctly.

Remaining: the same 44×44 sweep across the other 23 pages, and Phase 6 (768px tablet pass). See `docs/brain/LIVE_TODO.md` for full detail.

---

## PHASE 59 — #186 PHASE 5B (PARTIAL): `/events/[id]` TAB-CLIPPING BUG (2026-09-23)

`apps/web` only. A genuine functionality-loss bug, not a design-fit question: the event detail page's ANALYSIS/HISTORICAL/MAP/SOURCES tab row had no responsive handling, and at 360–390px its content width exceeded the viewport — the "sources" tab was silently clipped out of reach, not scrollable, not visible, completely unusable on a phone. Fixed with `overflow-x-auto` on the tab list; verified by actually scrolling to and clicking the previously-unreachable tab and confirming its content panel switched.

Also fixed: the PUBLISHED/VERIFICATION/LOCATION meta row crammed 3 columns into ~100px each at 360px, wrapping badly — now `grid-cols-1 sm:grid-cols-3`.

`/admin/metrics` and 4 overlay components (`ProductTour`, `FeatureHints`, `NotificationConnectPrompt`, `NotificationConnectModal`) checked and confirmed already mobile-safe — no changes needed.

**Session paused for a context handoff before Phase 5b finished.** In progress, not yet applied: a 44×44 tap-target fix for the homepage footer links (identified, same `min-h-[44px]` pattern used elsewhere this phase). See `docs/brain/LIVE_TODO.md` and the handoff doc for exact continuation point.

---

## PHASE 58 — #186 PHASE 5A: 4 MORE PAGES WITH THE SAME CRITICAL BUG (2026-09-23)

`apps/web` only. Grepped the whole codebase for the exact bug pattern that caused Phase 2's `/alerts`/`/calendar` overflow (`fixed`/margin values in raw pixels, unguarded by `md:`) instead of re-auditing file by file — found the byte-identical wrapper `fixed inset-0 left-[256px] right-[260px] top-16 ... p-10` unconditionally in `settings/page.tsx`, `backtesting/page.tsx`, `watchlist/WatchlistClient.tsx`, and `watchlist/[symbol]/page.tsx`.

**This was worse than the original bug**, not the same severity: screenshotted before the fix, content rendered in a narrow sliver with most text truncated and a large dead zone covering half the screen, because the fixed left/right offsets left near-zero usable width at 360px. Same fix as Phase 2 — gate every desktop value behind `md:` so `>=768px` is byte-identical to before.

Two more bugs in the same investigation: `WatchlistClient.tsx`'s header row had the same unwrapped title-vs-control shape as the original `/alerts` bug (fixed with `flex-wrap`), and its floating add button used a desktop-tuned offset that didn't account for the new mobile tab bar (screenshotted as a barely-visible sliver before the fix).

Also this batch: the `ALPHA` status badge removed from the sidebar (founder decision), and one genuine military-clearance-style string (`SEC_LVL: ALPHA`) replaced with copy that actually describes the modal. Confirmed six shadcn/ui primitives are dead code (zero importers) and six more files — including all 6 auth pages — are already mobile-safe despite carrying zero Tailwind breakpoint prefixes, so no changes were made to them.

Verified live at 360px and 1440px with real signed-in data on all four pages; full detail in `docs/brain/LIVE_TODO.md`.

---

## PHASE 57 — #186 PHASE 4: MAP BOTTOM SHEET — 0% → 100% MAP VISIBLE ON MOBILE (2026-09-23)

`apps/web` only. Fixes the single worst mobile bug in the product plus a real pre-existing bug found along the way.

**Founder-directed critical review before implementing:** did a full functional inventory of `/map` and checked the Stitch mock against it rather than reskinning blind. The mock omits the 24h tension sparkline (kept anyway — real functionality, not optional), invents a fabricated `LATENCY ~5M` stat (not included), and shows feed-card badges from a different page's design that don't match this page's real data shape (kept the real card format). Founder approved one deliberate addition beyond parity: mobile-only +/- zoom buttons (MapLibre `NavigationControl`), since phones have no scroll-wheel.

New `components/map/MobileTensionSheet.tsx` — `md:hidden`, tap-to-expand, owns no data (pure prop pass-through from `map/page.tsx`'s existing state). The two desktop panels, previously unconditional at *every* viewport (the actual cause of 0% map visibility on phones), now gate behind `hidden md:block`/`hidden md:flex`.

**Bonus fix, independent of the sheet work:** `MapSignalPopup.tsx` had a real bug — its width formula went negative below ~416px viewport, so tapping any map marker on a phone already did nothing. Fixed via a CSS custom property so desktop math is provably unchanged (verified the exact same `24rem+1rem` container-relative offset survives at 1440px).

Verified live at 390px with real signed-in data: map 0%→100% visible, zoom controls work, popup opens correctly with real signal data, cluster-zoom and point-tap handlers (untouched logic) confirmed still firing. Desktop 1440px confirmed byte-identical. Full detail + a verification-technique note (canvas click testing via the React fiber tree) in `docs/brain/LIVE_TODO.md`.

---

## PHASE 56 — #186 PHASE 3: MOBILE BOTTOM TAB BAR (2026-09-23)

`apps/web` only. First piece of the rework that actually looks like the Stitch design rather than a bug fix.

New `components/layout/MobileTabBar.tsx` — fixed bottom nav, `md:hidden`: FEED / MAP / ALERTS (unread badge) / WATCHLIST / MORE. MORE opens the existing off-canvas drawer (`Sidebar`'s, via `useUIStore.mobileSidebarOpen`) instead of a second nav surface — Calendar/Backtesting/Settings/Help/Logout are unchanged, still in the drawer. Icon names and active-route logic copied verbatim from `Sidebar.tsx` so mobile and desktop never drift independently. `TopBar.tsx`'s mobile hamburger removed as redundant with MORE. `<main>` gained mobile-only bottom padding to clear the fixed bar.

Verified live at 390px (correct active-state color per route, real unread badge, drawer opens/closes via the MORE button) and at 1440px (bar `display:none`, zero layout shift). Full detail + a tooling note (an input-simulation flake vs. a real bug, resolved by verifying the click handler directly) in `docs/brain/LIVE_TODO.md`.

---

## PHASE 55 — #186 PHASE 2: `/alerts` + `/calendar` MOBILE OVERFLOW FIXED (2026-09-23)

`apps/web` only, `className`-only edits (audited before commit — zero logic/handler/data changes).

The original diagnosis (TopBar search box `flex-1`/`min-width:auto`) was wrong — those `min-w-0` fixes measured zero effect. Real cause, found by scanning the live DOM for the actual rightmost-extending element: `alerts/page.tsx` and `calendar/page.tsx` both had a hardcoded `ml-[256px] mr-[260px]` on the page's own wrapper, duplicating the shared layout's sidebar margin, unconditionally on every viewport including phones with no sidebar at all. Gated both behind `md:`. A second bug in `alerts/page.tsx`'s header row (title + tab-switcher pill, no wrap) caused a narrow-band 33px residual at exactly 390px — fixed with `flex-wrap`.

`/alerts`: 0px overflow at 360/390/414/1024/1440; 183px at 768 is pre-existing (Phase 6 tablet-squeeze territory, not touched). `/calendar`: 0px at all six widths. `/dashboard` + `/watchlist` re-verified with no regression. Full detail + an honest workflow-correction note (repeated session sign-outs were self-inflicted by unnecessary server restarts, not real token expiry) in `docs/brain/LIVE_TODO.md`.

---

## PHASE 54 — #186 PHASE 1: COPY INTEGRITY + STITCH MOCKS ANALYSIS (2026-09-23)

`apps/web` + docs only. First ship of the re-planned #186 responsive rework (Stitch mobile mocks at `docs/stitch_mobile/`, commit `d10626b`, analyzed and adopted as **layout references only** — see D29/ADR 025).

- **Backtesting footer** (`app/(dashboard)/backtesting/page.tsx`) — dropped three fabricated claims (`SYSTEM HASH`, `LATENCY: 12ms`, `DATA INTEGRITY: 100% Verified`) that survived the earlier PHASE 49 cleanup of this same file.
- **Dashboard feed badge** (`app/(dashboard)/dashboard/page.tsx`) — the real-but-inconsistent `{n}% CONFIDENCE` pill replaced with the same source-confirmation label `MapSignalPopup` already uses, for one consistent language app-wide.
- **Design system declared.** Both `07_DESIGN_SYSTEM.md` files marked superseded (neither matched shipped reality). `docs/stitch_mobile/tactical_intelligence_terminal/DESIGN.md` is now canonical — verified token-identical to live `tailwind.config.ts`/`globals.css`.
- **New standing rule (D29/ADR 025):** Stitch mocks provide geometry, never copy, since they were generated from a pre-cleanup snapshot and reintroduce previously-removed fabrications. Also locked: drop `ALPHA` badge, drop military-roleplay copy, mobile tab bar is FEED/MAP/ALERTS/WATCHLIST/MORE.

Verified: `tsc --noEmit` + `next build` clean, full `apps/web` test suite passing, production build checked at 360px/1440px. Evidence + one honest verification gap: `docs/brain/LIVE_TODO.md`. Remaining phases (TopBar overflow, mobile tab bar, map bottom sheet, remaining screens, tablet pass) not started — founder decision: no Playwright/new test infra for this work, manual multi-width verification per phase instead.

---

## PHASE 53 — "LIVE"/"REAL-TIME" COPY HONESTY SWEEP (2026-09-23)

> Narrative summary for this tree. Full technical detail: `docs/brain/14_CHANGELOG.md` v0.86.0.

`apps/web` only, copy-only. Collectors check for new articles roughly every 30 minutes, not instantly, so every UI string that implied instant/real-time delivery was replaced with "updates roughly every 30 minutes" framing (or the misleading word dropped where it didn't fit): homepage hero badge and links, dashboard subtitle + "LIVE DATA FEED ON" signal-stream badge + sidebar "REAL-TIME SYNTHESIS", the map page's "Live Intelligence" panel and its labels, the Help modal, the onboarding tour, and the feed-degraded error banner.

The `/status` page's Intelligence Feed check also lost a fabricated "WebSocket" claim alongside the "live" fix — no WebSocket route exists anywhere in `apps/backend`.

Deliberately left unchanged: the Accuracy page's "live track record" link (different sense — ongoing, not instant), the pricing page's "Live signal feed" tier claim (business copy; whether the paid tier is actually undelayed vs. the ~30min baseline is unverified, not rewritten here), `/status`'s meta description (accurate — that page runs its checks fresh per request), and `IngestionStatusBanner`'s "Live ingestion" label (the one place in the product that's genuinely real-time-accurate).

**Known follow-up:** `apps/backend/src/lib/search-catalog.ts` still quotes the retired "LIVE DATA FEED ON" badge text — this task was explicitly scoped to `apps/web`.

## PHASE 52 — NEXT 16 `middleware.ts` → `proxy.ts` RENAME (2026-09-23)

`apps/web` only. Next 16.2.0 deprecated the `middleware` file convention in favour of `proxy`, and `next build` auto-applies the codemod — so the rename kept reappearing after every build and risked being committed accidentally inside unrelated work. Done deliberately instead, as its own commit.

`git mv apps/web/middleware.ts apps/web/proxy.ts` plus the exported function name. Supabase SSR session logic, the `isProjectReady` gate, and the `matcher` config are byte-identical. Backend `apps/backend/src/middleware/auth.ts` is a different thing entirely and is untouched.

**Verified both gate directions on the production build against a live signed-in session:** anonymous `/dashboard` + `/alerts` → 307 `/login` (identical to the pre-rename baseline); public `/`, `/login`, `/accuracy` → 200; signed-in `/dashboard`, `/watchlist`, `/alerts` all admitted with `sb-` cookies present. Build registers `ƒ Proxy (Middleware)`; deprecation warning gone. Held uncommitted until observed, because this file caused the 2026-08-28 site-wide outage. Brain changelog: v0.85.0.

---

## PHASE 51 — #186 RESPONSIVE FOUNDATIONS, PHASES 1+2 (2026-09-23)

`apps/web` only. First ship of the mobile/tablet responsive rework.

- **iOS input zoom fixed.** One `@media (max-width:767px)` rule in `globals.css` forces `input`/`select`/`textarea` to 16px. `!important` is required because the auth forms set `fontSize` via inline style objects. Mobile Safari zooms the viewport on focus below 16px.
- **Sub-12px type floor.** All 328 hardcoded arbitrary sub-12px Tailwind sizes across 36 files rewritten to `text-[12px] md:text-[Npx]` — 12px phone floor, desktop unchanged.
- **Table clipping.** `accuracy` and `admin/metrics` had `overflow-hidden` wrappers silently cutting off table columns on narrow screens → `overflow-x-auto` (+ `min-w-[520px]` on accuracy's 4-column table).
- **Public header overflow.** New shared `components/layout/PublicHeader.tsx` replaces the duplicated header in `accuracy` and `status`. `/accuracy` 111px → 0px, `/status` 117px → 0px at 360px.

Verified on the production build in a real browser at 360px, not on the dev server (which was serving a stale CSS chunk). Phases 3–6 — the 21 zero-responsive files, the map, the 768px tablet pass, tap targets, and the regression test — are **not** in this ship. Brain changelog: v0.84.0. Evidence: `docs/brain/LIVE_TODO.md`.

**Known worst remaining:** `/alerts` overflows **335px** at 360px and `/map` renders **0% map** on a phone (two `w-80` panels occlude the viewport; `overflow-hidden` hides it from scroll metrics).

---

## PHASE 50 — ACLED CLAIMS REMOVED FROM WEB COPY (2026-09-23)

> Narrative summary for this tree. Full technical detail: `docs/brain/14_CHANGELOG.md` v0.83.0.

- Homepage "How it works" card, dashboard coverage line, and `/status` pipeline-check detail no longer name ACLED as an active source — it's confirmed inactive in production (no credentials configured).
- `apps/backend`'s real ACLED integration code and the founder-only `/admin/service-status` page (already honest) are untouched.

## PHASE 49 — BACKTESTING FABRICATED-ENGINE + ACCURACY-STAT REMOVAL (2026-09-23)

> Narrative summary for this tree. Full technical detail: `docs/brain/14_CHANGELOG.md` v0.82.0.

- Removed the always-visible fabricated "GENESIS-X_V4" engine name and "15 years of geo-political volatility markers" claim from the Backtesting Lab panel — replaced with honest "Scenario Simulator" framing.
- Removed the fixed, never-varying 71% `accuracyPct` stat end to end (API + UI) — it implied a real track record next to the demo-mode disclaimer.
- A real backtesting engine over real historical data remains unbuilt (backlog C1 / #171) — this was a data-honesty fix, not new capability.

## PHASE 48 — #178 LIST MATERIALITY FIELDS + #179 MAP POPUP SOURCE CONFIRMATION (2026-09-21)

> Narrative summary for this tree. Full technical detail: `docs/brain/14_CHANGELOG.md` v0.81.0.

- List `GET /api/signals` now maps `novelty` / `sourceConfirmation` / `materialityReasoning` (same parsers as `:id`).
- Map popup shows a null-hidden source-confirmation label instead of `{n}% confidence`.

## PHASE 47 — HOMEPAGE STATS COUNT VIA RESPONSE BODY (2026-09-21)

> Narrative summary for this tree. Full technical detail: `docs/brain/14_CHANGELOG.md` v0.80.0.

- `getHomepageStats()` now uses a non-HEAD exact count (`select("id", { count: "exact" })`) so "N signals tracked" does not depend on a `Content-Range` header.
- Failures log the full Postgrest error object.

## PHASE 46 — HEADER SEARCH = CMD+K + LAST-RESORT FALLBACK (2026-09-20)

> Narrative summary for this tree. Full technical detail: `docs/brain/14_CHANGELOG.md` v0.79.0.

- Header search box is a button that opens the existing Cmd+K palette (`commandPaletteOpen` in `useUIStore`). Old in-page `searchQuery` / `searchSubmitted` filter path removed.
- Last-resort **"Not sure? Try"** row → Intelligence Feed when the palette has no matches. Keyword lists expanded; backend search-catalog page copy kept in sync.

## PHASE 45 — DOCS ONBOARDING CATCH-UP (2026-09-20)

> Narrative summary for this tree. Full technical detail: `docs/brain/14_CHANGELOG.md` v0.78.0.

- `21_PROJECT_BRIEFING.md` synced to 2026-09-20 (was August). Materiality gate, chat, accuracy, Help, Fuse/`sort=relevance`, and current open ops items are now in the file a new model is told to paste first.
- `00_CURRENT_BBR_CONTEXT.md` gained a shipped-since table and real repo paths.
- Historical files (`22_IMPLEMENTATION_LOG`, `CLAUDE_CONTEXT`, brain `13_PROMPTS`) marked as such. `19_ROADMAP` accuracy/outcome-tracker checked. Architecture §9 added.

## PHASE 44 — SEARCH-QUALITY FIX: CMD+K FUZZY MATCH + RELEVANCE SORT (2026-09-20)

> Narrative summary for this tree. Full technical detail: `docs/brain/14_CHANGELOG.md` v0.77.0.

- Command palette Pages/Watchlist/Alert-Rules matching is now Fuse.js fuzzy+keyword, not exact substring. Added a missing Economic Calendar page entry.
- New `sort=relevance` (recency+severity blend, application-code ranked) on both the Next.js BFF and Fastify signals routes; command palette's own Signals search now uses it. Intelligence Feed page's default sort unchanged.
- Corrected a stale doc claim that the BFF signals route proxies to Fastify — it reads Supabase directly and is the only one of the two with a `search` param.

## PHASE 43 — #174 HOMEPAGE SUBTEXT + #175 TENSION INDEX CLICK-OUTSIDE (2026-09-20)

> Narrative summary for this tree. Full technical detail: `docs/brain/14_CHANGELOG.md` v0.76.0.

- Landing hero `<p>` is now "Blue Beacon Research — Geopolitical Intelligence for Commodity Traders". Headline and meta unchanged.
- Map Tension Index info tooltip closes on outside click; hover preview and methodology sentence unchanged.

## PHASE 42 — HOMEPAGE COPY INTEGRITY (2026-09-20)

> Narrative summary for this tree. Full technical detail: `docs/brain/14_CHANGELOG.md` v0.75.0.

- Landing no longer claims 42ms / 100% Verified / 40yr archive / Encrypted Support / sub-second synthesis.
- Copy retone to research language; live `signals` count; `/accuracy` link without a homepage hit-rate %.
- Monitor / Analyst / Pro prices unchanged; Pro archive label is now 5-year price history.

## PHASE 41 — #143 LEFTOVER: EVENT-DETAIL MATERIALITY FIELDS (2026-09-20)

> Narrative summary for this tree. Full technical detail: `docs/brain/14_CHANGELOG.md` v0.74.0.

- Event-detail now surfaces already-stored `novelty` / `source_confirmation` / `materiality_reasoning` (null-hidden).
- `/api/signals/:id` mapping + MARKET IMPACT ASSESSMENT labels + ANALYSIS "Why this signal".
- SignalQuickView header drops raw `{n}% confidence`. Timeline / related-event clustering not built.

## PHASE 40 — #155 MINIMAL FAQ + FEEDBACK FORM (2026-09-19)

> Narrative summary for this tree. Full technical detail: `docs/brain/14_CHANGELOG.md` v0.73.0.

- Logged-in `/help` with 10 FAQ answers from current classifier / materiality-gate / accuracy / LIVE behavior.
- Feedback form writes `feedback_submissions` (chose table over Resend: web app has no `RESEND_API_KEY`). No live chat.
- Discoverable from Sidebar Help, Settings, TopBar avatar, Cmd+K. Search-assist FAQ catalog filled.

## PHASE 39 — FASTIFY /DOCS NO LONGER PUBLIC (2026-09-19)

> Narrative summary for this tree. Full technical detail: `docs/brain/14_CHANGELOG.md` v0.72.0.

- Production `GET /docs` was unauthenticated Swagger UI + OpenAPI JSON for the full `/v1` surface.
- Swagger now registers only for `NODE_ENV=development|test`. Auth hook no longer skips `/docs` in production.

## PHASE 38 — CMD+K SEARCH ASSIST (2026-09-19)

> Narrative summary for this tree. Full technical detail: `docs/brain/14_CHANGELOG.md` v0.71.0.

- Existing Cmd+K Pages/Signals/Watchlist/Alert Rules search kept. Suggested group is a separate, labeled fallback when that search returns fewer than 2 hits.
- `POST /v1/search/assist` retrieves real page copy via pgvector, then one Haiku sentence on the chat daily budget. FAQ copy indexed as of #155.

## PHASE 37 — DRIVER.JS FEATURE HINTS (2026-09-19)

> Narrative summary for this tree. Full technical detail: `docs/brain/14_CHANGELOG.md` v0.70.0.

- First-time pulsing hints (not a guided tour) on Watchlist chips/dropdown, dashboard FilterBar, and event-detail RECORD.
- Seen state is per-browser `localStorage` (`bbr_hint_seen_<id>`). RECORD hover tooltip matches what `handleRecord()` actually writes.

## PHASE 36 — #146 PROSPECT/DEMO ACCOUNTS EXCLUDED FROM USAGE NUMBERS (2026-09-19)

> Narrative summary for this tree. Full technical detail: `docs/brain/14_CHANGELOG.md` v0.69.0.

- 10 Admin-API-created, pre-confirmed demo accounts. Confirm Email stays ON globally.
- `profiles.is_test_account` is filtered out of founder-console usage metrics and digest eligibility.
- No `apps/web` signup/login bypass. `/v1/accuracy` sample size is pipeline `signal_outcomes`, not a user count.

## PHASE 35 — #142 INDIVIDUAL_SOCIAL_MEDIA WATCHLIST DATA (2026-09-19)

> Narrative summary for this tree. Full technical detail: `docs/brain/14_CHANGELOG.md` v0.68.0.

- Data-only. Live `media_impact_watchlist` is 8 sourced rows (was 7). Classifier, cache, and `[Media-Impact]` tag unchanged.
- Elon Musk evidence is now the August 2018 "funding secured" tweet / SEC settlement record. `markets` still empty (TSLA and BTC are not on BBR's allowlist).
- New `Compromised official social-media account` row for the April 2013 AP Twitter hack (~$136B S&P 500 drop). Not a named individual's credibility. No Trump-named individual row.

## PHASE 34 — #123 REMAINDER: EVENT DETAIL IN A NEW TAB (2026-09-19)

> Narrative summary for this tree. Full technical detail: `docs/brain/14_CHANGELOG.md` v0.67.0.

- Every click that opens `/events/{id}` now uses `target="_blank" rel="noopener noreferrer"` (same pattern as the 2026-09-11 quick-view "View full details" link).
- Live Intelligence Feed is inline in `dashboard/page.tsx`; `SignalCard.tsx` is unused on web.
- ProductTour handoff to the event page stays same-tab so Joyride can continue.

## PHASE 33 — #145 WATCHLIST EMPTY-STATE DEFAULTS + SINGLE RANGE CHART (2026-09-19)

> Narrative summary for this tree. Full technical detail: `docs/brain/14_CHANGELOG.md` v0.66.0.

- `/watchlist` first-paints shared `COMMODITIES` cards when the user has no selections; category chips add/remove (dropdown kept). Live prices only.
- `/watchlist/[symbol]` is one chart with 1M / 6M / 1Y / 3Y / 5Y. 1M from the 90-day DB series; longer ranges from the existing Yahoo weekly 5y fetch. The two honest 5Y fallback sentences are unchanged.

## PHASE 32 — SIDEBAR LOGO HOME LINK + LANDING SUBTEXT (2026-09-18)

> Narrative summary for this tree. Full technical detail: `docs/brain/14_CHANGELOG.md` v0.65.0.

- Sidebar brand name links to `/dashboard`.
- Landing hero subtext (the `<p>` under the h1) was set to a short brand line (later replaced by #174). Headline and meta description unchanged.

## PHASE 31 — #144 MULTI-HORIZON OUTCOME CHECKPOINTS (2026-09-13)

> Narrative summary for this tree. Full technical detail: `docs/brain/14_CHANGELOG.md` v0.64.0.

- `outcome-tracker.ts` writes a `signal_outcomes` row for each of 1h / 4h / 24h / 48h once a signal is that old. 48h stays in the list with the same thresholds and 24h price-distance guard. A 5-minute checkpoint was not added (price sync is 15 minutes).
- `GET /v1/accuracy` still aggregates only `checkpoint_hours = 48`. No `/accuracy` time-horizon selector.
- Unique key on `signal_outcomes` widened from `(signal_id, asset)` to `(signal_id, asset, checkpoint_hours)` so multiple horizons can coexist. Existing 48h rows were not rewritten.

## PHASE 30 — #143 MARKET IMPACT ASSESSMENT (2026-09-13)

> Narrative summary for this tree. Full technical detail: `docs/brain/14_CHANGELOG.md` v0.63.0.

- Relabels the event-detail / SignalQuickView "PROJECTED IMPACT" box to **MARKET IMPACT ASSESSMENT**. Not a new product surface.
- Named parts from #141/#142 fields: market mechanism, affected markets (CommodityChip, confidence-free since #140), direction, event category display names, reused `[Media-Impact]` tag. Empty mechanism + empty impacts → exact Caldara & Iacoviello (2022) fallback sentence. `is_preview` → `/calendar` note.
- Next.js BFF maps `eventCategory` / `marketMechanism` / `isPreview`; `/api/signals/:id` also returns `currencyPairImpacts`.

## PHASE 29 — #142 LIVE MEDIA-IMPACT WATCHLIST (2026-09-13)

> Narrative summary for this tree. Full technical detail: `docs/brain/14_CHANGELOG.md` v0.62.0.

- Replaces #141's temporary hardcoded 7-entry watchlist in `classifyEvent()` with `public.media_impact_watchlist` (public-read / service-role write, same RLS shape as `signal_outcomes`). Seeded with the 7 sourced communicators only — no Saylor, no Wood. Elon Musk markets omitted because BBR does not track BTC.
- New `signals.media_impact_entity` populated from a new `mediaImpactEntity` classify field (exact watchlist `entity_name`, or null). Backend caches the active list for 10 minutes.
- `apps/web` shows a distinct `[Media-Impact]` tag on dashboard cards / stream, quick-view, and the event detail page whenever the field is set, with the entity name and a short caveat. Copy describes a sourced historical reaction pattern — not a forecast, not a buy/sell.

## PHASE 28 — #141 MATERIALITY GATE: THE PIPELINE'S FIRST REAL "DOES THIS MEAN ANYTHING?" REJECT STEP (2026-09-13)

> Narrative summary for this tree. Full technical detail (prompt text, sanitization, per-call-site wiring, real verification output): `docs/brain/14_CHANGELOG.md` v0.61.0.

- **The problem, confirmed by direct DB audit (#139):** 63% of signals in a 14-day window sat at severity 1-4, many with empty commodity impacts and, per Claude's own summary, "no market impact" — because classification and materiality (should this even become a signal) were never separated. Once `classifyEvent()` returned anything, it became a `signals` row, full stop.
- **The fix:** a second, independent gate Claude (and the heuristic fallback) must clear after classifying — BBR's own materiality principle, inspired by (not literally applying) the reasonable-investor standard from US securities law. It asks: taking the story's own claims at face value, would a trader/import-export business/fund analyst actually change a decision because of this? It deliberately does NOT gate on whether the underlying claim is likely to be true — BBR assesses market impact of what's reported, fast, not outcome-prediction — but does gate hard on genuine novelty (new claim vs. a reminder of an already-known schedule) plus a real transmission mechanism (a stated market mechanism, a hit on a hardcoded 7-entity watchlist of market-moving figures/institutions, or a genuine armed-conflict/security event).
- **New `signals` columns:** `relevance`, `novelty` (0-1 floats), `event_category` (9-value enum), `market_mechanism` (plain-language string or null), `is_preview` (true only for a pure calendar-reminder with no new claim), `source_confirmation` (official/reported/speculative — sourcing *type*, not truth), `materiality_pass` (the actual gate — existing rows backfill true, does not retroactively hide anything already live), `materiality_reasoning`.
- **Enforced at all five live classify-then-insert call sites** (GNews, GDELT, RSS, ACLED, reconciliation collectors); a `materialityPass: false` result skips the `signals` insert entirely (the `raw_events` row is kept regardless, for dedup/audit) and logs the rejection to the existing `service_health_events` health log. The dormant `ai-classifier.ts` worker got a comment, not the gate, since nothing enqueues jobs onto it today.
- **Verified live against production, real numbers:** a routine-administrative junk story correctly failed the gate (`materialityPass: false`, specific reasoning naming the failed criterion); a pure "Fed meets next Wednesday" calendar-reminder story correctly scored `isPreview: true, novelty: 0, materialityPass: false`; a real Red Sea tanker-strike story correctly passed with a genuine, non-invented market mechanism and populated every new field. All three ran through the real Claude API (not the heuristic fallback) and were cleaned up after.
- **Known, documented v1 limitation:** novelty scoring uses a coarse "was a same country+event_type signal logged in the last 48h" hint, not real semantic/paraphrase duplicate detection — that's separate future work, not attempted here. The watchlist is a hardcoded array pending #142's live database table.

## PHASE 27 — #140 HIDE RAW CLASSIFIER CONFIDENCE ON COMMODITYCHIP (2026-09-13)

> Narrative summary for this tree. Per-commit evidence: `docs/brain/LIVE_TODO.md`. Technical record: `docs/brain/14_CHANGELOG.md` v0.60.0.

- `CommodityChip` visible text is ticker + direction arrow on `sm` and `md`.
- Classifier confidence stays on the API/prop and in an unambiguous screen-reader label; it is not shown as a percent next to the arrow.

## PHASE 0 — ORIGINAL IDEA (Pre-project)

**Starting point:** The idea emerged from a simple frustration — commodity traders and importers consistently find out about geopolitical events AFTER markets have already moved. The Houthi Red Sea attacks in late 2023 were a perfect example: businesses that imported goods via that route found out about the disruption from their suppliers, not from any early-warning system.

**Original concept:** A news aggregation tool specifically for Indian commodity traders on MCX/NSE. India-focused. WhatsApp-native alerts. Simple severity scoring.

**Original name:** GeoSignal (later renamed Blue Beacon Research)

**Why India-first was discussed:** India has a large, underserved retail commodity-derivatives trader base (the "2.5M+" figure cited at the time was not independently sourced — see ADR 012 / D16). WhatsApp penetration is near-universal.

---

## PHASE 1 — CONCEPT EXPANSION

**Decision: Go global, not India-specific**
After evaluating the product-market fit more carefully, restricting to India was seen as a ceiling. GDELT, ACLED, Guardian API — all the data sources are global. Artificially restricting to India wastes the pipeline. Geopolitical intelligence is inherently global — "the Bloomberg for India" is weaker positioning than "the affordable Bloomberg for the world."

**Name change: GeoSignal → Blue Beacon Research**
- GeoSignal: generic, technical, forgettable
- Blue Beacon Research: specific, institutional, distinctive
- "Beacon" directly maps to the product (a signal that warns ships of danger)
- "Research" positions as a research firm, not an AI tool
- This distinction is critical: "AI tool" = cheap wrapper. "Research firm" = trusted, expert, premium.

**Positioning crystallised:**
"AI-powered with a team of researchers continuously analyzing the severity of news and its implications on trades." The word "researchers" was a deliberate choice — never say "AI models," always say "our team."

---

## PHASE 2 — ARCHITECTURE DECISIONS

**Tech stack decided:**
- Turborepo monorepo (apps/web, apps/backend, apps/mobile, packages/shared)
- Next.js 16 App Router (not Pages Router — server components for SEO)
- Fastify 4 (not Express — 2-3x faster JSON serialization)
- Supabase (Postgres + Auth + RLS + PostGIS — one vendor for DB + auth)
- BullMQ + Upstash Redis (async AI classification pipeline)
- Railway (backend + workers hosting)
- Vercel (web hosting)
- Claude 3.5 Haiku + Sonnet (classification + briefings)

**AI cost problem identified early:**
At 350 raw events per 15-minute GDELT cycle = ~33,600 events/day. Without pre-filtering, every event sent to Claude costs ~$0.40/1000 tokens. Risk: $400/month with zero revenue. Solution identified: keyword pre-filter before AI classification. Implementation: STILL PENDING as of August 2026.

> ⚠️ UPDATED 2026-08-19 — this "still pending" note is stale; the keyword pre-filter (`isRelevantEvent()` with `HIGH_RELEVANCE_KEYWORDS`/`EXCLUDE_KEYWORDS`) has since been implemented and is confirmed operational in `gdelt-collector.ts` and `gnews-collector.ts`.

**Data sources decided:**
- GDELT: free, updates every 15 minutes, global coverage, machine-readable
- ACLED: structured conflict data with GPS coordinates, actor information
- GNews API: general news with API key
- Guardian API: policy/economics coverage (planned, not fully integrated)
- US Treasury RSS, Federal Reserve RSS: sanctions and policy (planned)

**Why GDELT was chosen as primary:**
- Free
- Updates every 15 minutes
- Covers 100+ countries
- Structured format with Goldstein scale (conflict severity built in)
- GPS coordinates for chokepoint proximity calculation
- The backbone of every academic geopolitical risk study

---

## PHASE 3 — PRODUCT DESIGN

**The 7-page product structure decided:**
1. Landing page (/)
2. Auth suite (/login, /signup, /verify, /forgot-password)
3. Onboarding (/onboarding)
4. Intelligence Feed (/dashboard)
5. Global Map (/map) — BONUS, not originally planned
6. Watchlist (/watchlist)
7. Alerts (/alerts)
8. Backtesting (/backtesting)
9. Settings (/settings)
10. Event detail (/events/[id])

**The "research terminal" aesthetic decided:**
Every design choice reinforces "professional intelligence terminal":
- Dark backgrounds, green accent, monospace fonts for data
- "Node: BB-ALPHA-09" cosmetic branding
- "SECURE NODE: BB-ALPHA-09 • V4.22.0" on login
- "Terminal Sentinel v2.4.0-STABLE" in dashboard
- All caps section labels, military/operator language

**Pricing decided:**
- Free (Monitor): delayed 4 hours
- $49/month (Analyst): real-time + Telegram
- $199/month (Pro): API + backtesting + multi-seat
- $499/month (API/Institutional): full REST/WS API + webhooks

**Stripe decision: stub completely**
Building Stripe before first paying customer adds complexity with no revenue benefit. All users hardcoded to 'pro'. Implement Stripe only when first person asks to pay.

---

## PHASE 4 — INITIAL BUILD (Cursor/Antigravity sessions)

**What was built:**
- Full Turborepo monorepo with all 4 packages
- Complete Supabase schema: 15+ tables with RLS policies
- GDELT collector worker (every 15 min)
- ACLED collector worker (every 30 min)
- GNews collector worker (every 30 min)
- AI classifier worker (BullMQ, Claude 3.5 Haiku)
- Signal generator worker (Claude 3.5 Sonnet for severity ≥ 7)
- Alert dispatcher worker (Telegram + Slack + Webhook + Expo Push)
- Price syncer worker (Alpha Vantage — later found to be exhausted)
- Sanctions syncer worker (daily OFAC/EU/UN sync)
- All 10 pages of the web terminal
- Mapbox global conflict map
- BullMQ queue system with 4 queues
- Fastify API with 12 route groups
- Complete auth suite with Supabase SSR
- Onboarding flow (partial — missing region/commodity/severity steps)
- AccessLimitedModal (scarcity/waitlist gate)
- lib/flags.ts PROJECT_READY gate

**What was NOT built correctly:**
- Google OAuth: button exists, /auth/callback route missing
- Railway Root Directory: never set → backend never deployed
- Railway workers service: never created → workers never ran
- Signal pre-filter: never implemented → FIFA news as top signal
- Country extraction: broken → all signals show UNKNOWN
- Alpha Vantage: free tier exhausted immediately → watchlist blank
- Error boundaries: never created → crashes show white screen
- Settings tabs: only Account tab works, 4 tabs empty
- Telegram webhook: never set after deployment

---

## PHASE 5 — COMPETITOR RESEARCH UPDATE (July/August 2026)

**WorldMonitor grew:**
- From 41K to 59K GitHub stars (fastest growing open-source OSINT tool)
- Launched paid Pro tier with AI analyst chat, daily digests, MCP connectors
- Added sub-sites: finance.worldmonitor.app, commodity.worldmonitor.app, energy.worldmonitor.app
- This is the biggest competitive update since the project started

**New entrant: Earthian AI**
- Purpose-built geopolitical risk model for financial institutions
- Enterprise-only, API-first
- Not a direct competitor but validates the market

**Strategy confirmed: don't compete on breadth**
WorldMonitor wins on raw data breadth (500+ feeds, 21 languages, webcams). BBR wins on personalized alerts, commodity-specific backtesting, trader-first framing, economic calendar integration.

**Competitor gap identified: Economic Calendar**
Every tool traders use (ForexFactory, TradingEconomics, InvestingLive) has an economic calendar showing scheduled events (CPI, NFP, Fed decisions). BBR has none. This is the largest single competitive gap. Added to S1 (Should Have) backlog.

**New feature identified: Price-at-signal display**
Stocknews.ai shows "signal fired at $84.20 | now: $87.31 +3.7%" on every card. Traders immediately know if they're early or late. Added to backlog.

---

## PHASE 6 — CURRENT STATE (August 2026)

> ⚠️ UPDATED 2026-08-19 — this "current state" snapshot is itself an early, now-superseded point in the changelog (predates even the "9 migrations" / Railway-operational state described elsewhere in this doc tree). By the 2026-08-18/19 ground truth, Railway backend+workers are operational, the signal pre-filter and Google OAuth are fixed, Yahoo Finance replaced Alpha Vantage, and the alert-dispatch pipeline (a separate, later-discovered bug) has also been fixed. Treat this section as a historical snapshot, not current status.

**The app is live at bluebeaconresearch.com but:**
- Backend API has never deployed (Railway misconfiguration)
- Workers have never run in production
- All signals are from initial test ~4 months ago
- Signal quality is poor (FIFA Vancouver as top signal)
- Watchlist is blank (Alpha Vantage exhausted)
- Google OAuth broken
- 6 critical issues blocking real launch

**Next immediate steps:**
1. Add Railway billing ($1.00 credit left)
2. Set Root Directory in Railway Settings → deploy API
3. Create second Railway service for workers
4. Fix signal quality pre-filter
5. Replace Alpha Vantage with Yahoo Finance
6. Fix Google OAuth
7. Wire all non-functional UI elements
8. Open to public users

---

## PHASE 7 — RELIABILITY, VERIFICATION & DOCUMENTATION HARDENING (2026-08-18 to 2026-08-19)

**Everything in "PHASE 6 — CURRENT STATE"'s blocker list above is now resolved.** See `docs/brain/14_CHANGELOG.md` v0.19.0 through v0.23.0 for the full technical record — this entry is a narrative summary for this tree, not a replacement for that log.

- **Alert dispatch found completely non-functional and fixed**: every collector was inserting signals correctly, but nothing had ever triggered dispatch to any channel (Telegram/Slack/webhook/push) — a wiring gap upstream of credentials, not a config problem. Fixed by calling the dispatch logic inline from each collector right after insert, mirroring the pattern already used for inline classification. The dormant BullMQ queue this bypassed was kept in code, not deleted, and clearly commented as reserved/inactive.
- **Password reset, login-redirect, and Tailwind styling bugs** across the most-rendered dashboard components (SignalCard, SeverityBadge, CommodityChip, PriceTicker, Logo, and the auth pages) fixed. A related, deeper Tailwind token-naming fragmentation was found still open in the shadcn UI primitives and two other pages — flagged, not yet fixed.
- **Observability wired for the first time**: Sentry (web app had zero wiring despite the dependency being installed), PostHog (signup → first-signal-view → first-alert-rule funnel), a CI gate (`type-check` on every push/PR, previously nothing ran automatically).
- **Database cleanup**: a stale, actively-misleading `production_schema.sql` (described 4 of 17 real tables) deleted; RLS policy consolidation, six missing indexes, and a duplicate-signal guard shipped in a new migration, applied to the live database and verified via Supabase's own Security/Performance Advisors — not just assumed from a clean `git commit`.
- **Auth & UX items re-verified live**, not just re-read from code: Watchlist's "Select All," the price-history sparkline, dropdown styling consistency across three pages, and the onboarding walkthrough were all driven through a real browser session with a throwaway test account to confirm they actually work, after a prior report on these had gone unconfirmed for several days.
- **The `signal-generation` dormant-queue bug** (severity ≥7 briefings never actually generating — confirmed 0 of 423 qualifying signals had one, ever) found and fixed the same way alert-dispatch was.
- **Geocoding investigated and explicitly deferred past launch by founder decision** — confirmed still using region-centroid-plus-jitter, not real per-article coordinates; not fixed, not forgotten, a deliberate scoping call pending either a geocoding API integration or a much larger gazetteer.
- **This documentation pass itself**: both `docs/brain/` and `docs/claude_project/` annotated in place — additive only, nothing deleted or reworded — to close the gap between what these planning docs said and what's actually true as of 2026-08-19. Also surfaced, as a decision point for the founder rather than something resolved here: several filenames exist in both doc trees as either true forks (same origin, diverged) or entirely different documents that happen to share a name — and separately, `docs/claude_project/22_IMPLEMENTATION_LOG.md` was found to be a content-identical copy of `docs/brain/CLAUDE_CONTEXT.md` under a different filename, missed by the filename-based duplicate check until read directly.

---

## PHASE 8 — PERSONALIZATION, ALERTS REWORK, DAILY DIGEST (2026-09-07)

> Narrative summary for this tree. Full technical record: `docs/brain/14_CHANGELOG.md` v0.34.0 and `docs/brain/LIVE_TODO.md`.

- **Personalization core (#81)** — `user_preferences` (which already existed since the init schema) extended by an additive migration: `onboarding_completed_at`, `created_at`, and reserved `forex_pairs`/`equity_tickers` columns. `/onboarding` became a 2-step wizard whose second step captures the commodities and regions a user follows. A new `/api/signals?personalized=true` mode (default **off**) narrows the feed to signals overlapping those saved preferences; the dashboard shows a "My Feed / Full Feed" toggle. Personalized responses are never written to the shared response cache.
- **Watchlist preference-awareness (#89)** — `/watchlist` now seeds its default commodity list from the user's saved preferences instead of a hardcoded pair, with a "My Commodities / Show All" toggle and a "You follow this" chip on the per-commodity drill-down.
- **Alerts reframe (#82)** — every alert on `/alerts` and every Telegram/Slack alert message is now structured into four labelled sections: **Event → Why it matters → Which instruments → Alert threshold**. When the deeper analyst briefing isn't available (no Anthropic credit that cycle) the card shows the plain event summary with an honest note rather than inventing a rationale — consistent with the no-fabricated-data rule. Each alert links back to the source article(s) it was built from, and the page carries one non-intrusive "informational only, not financial advice, never a buy/sell recommendation" line. The existing per-rule severity threshold (`alert_rules.min_severity`) is now surfaced as a prominent "alert only above this threshold" control instead of being buried in the rule-creation modal.
- **Personalized daily digest (#83)** — a new once-daily email (06:00 UTC, `node-cron` in the workers service) sends each onboarded user their own top 5 signals from the last 24 hours, filtered to the regions and commodities they follow (not a global top-5), in the same four-section framing as the in-app card. Sent through the **existing Resend account** (verified domain `send.bluebeaconresearch.com`) — no new email provider. A "Daily Digest" opt-out toggle was added to Settings → Notifications, backed by a new `user_preferences.digest_enabled` column (default on). ~~**Open production step:** `RESEND_API_KEY` still needs to be set on the Railway `workers` service~~ — **resolved same day**, and the **full production cron path is now end-to-end confirmed**: a one-off verification (no code change) briefly re-pointed `DIGEST_CRON` at a near-term time, and the deployed `workers` service's own cron callback ran `runDigestOnce()` and delivered a real personalized digest via the Railway key (Resend id `ffc24290-8ad1-4338-ac15-9c24707f60a1`, status delivered, distinct from the earlier manual test send `e06df2b3-…`). `DIGEST_CRON` was reset to `0 6 * * *`.
- **Verification** (founder-mandated, done): Playwright screenshot of the reworked alert card; three real Telegram messages from a live dispatch; a direct SQL check proving the digest pulled a test user's preference-matched signals rather than the global top-5; one real digest email delivered through Resend; and (2026-09-07) a one-off production run of the deployed worker's own digest cron delivering a real email via the Railway `RESEND_API_KEY`. No billing/payment code touched; the anti-fatigue `min_severity` default left unchanged.
- **Economic calendar (#86), same day** — a new `/calendar` page: this week's events and a longer upcoming list (Fed, ECB, BOJ, US CPI/NFP/GDP, the OPEC oil market report), a live countdown to the next high-impact release, and 🔴/🟡/🟢 impact indicators. Ships on a **static, manually-curated data file** rather than a paid calendar API, by deliberate choice — every date was pulled from the relevant institution's own published schedule, not guessed, and no OPEC+ ministerial meeting date is shown for this window because none has been published yet. Forecast/Previous/Actual are intentionally blank (no live feed exists yet) rather than invented. A live provider can replace the static file later without touching the page itself. Full detail: `docs/brain/14_CHANGELOG.md` v0.35.0.

---

## PHASE 9 — FOREX PAIR TAXONOMY #87 (2026-09-09)

> Narrative summary for this tree. Full technical record: `docs/brain/14_CHANGELOG.md` v0.36.0 / v0.36.1 / v0.36.2 / v0.36.3 and `docs/brain/LIVE_TODO.md` (#87). Cleared by ADR 013's forex-only softening — equity stays separately gated.

- **Phase 1 — schema + classifier + price sync (`a15e2fd`, backend-only).** New additive `signals.currency_pair_impacts jsonb` column (migration `20260909035949_forex_pair_impacts.sql`), mirroring `commodity_impacts`. `claude.service.ts` gained `ALLOWED_FOREX_PAIRS` (EURUSD|GBPUSD|USDJPY|USDCHF|USDRUB|USDCNY), a forex alias map, `normalizeForexPair()`, `sanitizeForexImpacts()`, and a `currencyPairImpacts` field in the Claude prompt / `ClassificationResult`. `EURUSD`/`USDRUB` were **removed** from `ALLOWED_COMMODITY_ASSETS` — they were never commodities; historical `commodity_impacts` rows were left as-is, not backfilled. Heuristic fallback covers USDRUB (Russia + sanctions) and USDCNY (China + tariff/Taiwan) only; the other four pairs are AI-only on that path. `price-syncer.ts` now also syncs 6 Yahoo `<PAIR>=X` forex tickers into the (misnamed) `commodity_prices` table.
- **Phase 1B — close the live-ingestion gap (`abb2004`, backend-only).** Phase 1 only wired the dormant `ai-classifier.ts`, so no production signal actually carried `currency_pair_impacts`. Added it to the three real signal-creation inserts — `signal-merge.ts` `insertOrMergeSignal()` (the live rss/gnews/gdelt path), `reconciliation.ts`, `acled-collector.ts`. ADR 010 merge semantics preserved: impacts are written once at row creation and never rewritten on a duplicate/escalation merge, exactly as `commodity_impacts` always has been.
- **Phase 2 — onboarding, feed filter, watchlist (`55df380`, `apps/web` + `packages/shared`).** Wires the until-now-unused `user_preferences.forex_pairs` column into the **existing** #81/#89 mechanisms — no second onboarding flow, no new feed-filter param, no separate watchlist toggle. New shared `FOREX_PAIRS` constant. `/onboarding` step 2 gained a "Currency pairs you follow" chip list using the same helpers as the commodities list. `/api/signals?personalized=true` now also matches each saved pair against `currency_pair_impacts`, folded into the same single `OR` filter, and returns `currencyPairImpacts` in the payload. `/watchlist` seeds its "My Commodities / Show All" default from `commodities ∪ forex_pairs` and lists all 13 assets; `/api/prices`' Redis-fallback symbol list was widened. **A latent bug was fixed in passing:** the onboarding `user_preferences` upsert lacked `onConflict: "user_id"` (the table's PK is `id`, with a separate UNIQUE on `user_id`), so for any user who already had a preferences row it 409'd and silently dropped every captured preference — commodities and regions included, not just the new forex field.
- **Verification (Playwright + SQL).** Phase 1: `information_schema`, a real Claude classification (USDRUB landed in `currency_pair_impacts`, not `commodity_impacts`), a forced heuristic run, a real price-sync run. Phase 1B: a real Russia-sanctions event through the live path stored a row matchable by the same jsonb-contains operator production commodity matching uses. Phase 2: real login → onboarding wrote `forex_pairs=["EURUSD","USDCHF"]`; a personalized feed with only those two prefs returned exactly the one signal carrying a matching `currency_pair_impacts` and turning personalization off restored the full feed; `/watchlist` showed both pairs with live prices and the "My Commodities" ⇄ "Show All" toggle round-tripped.
- **Phase 3 — alert rules, dispatcher, digest (`a102e68`, backend + web + one additive migration).** New additive `alert_rules.forex_pairs text[]` column (migration `20260909044602_alert_rules_forex_pairs.sql`), mirroring `alert_rules.commodities`; `min_severity`'s conservative default untouched. The alert dispatcher now matches a rule when its `forex_pairs` overlap a signal's `currency_pair_impacts`, OR'd with the existing commodity match; the Telegram/Slack/in-app "Which instruments" line lists forex pairs alongside commodities. The daily digest folds each followed pair into the same single containment `OR` against `currency_pair_impacts`, credits forex hits in the "matched" reason, and its copy now reads "regions, commodities, and forex pairs you follow". The create-rule modal (on `/alerts` and each event page) gained a 6-pair multi-select; rule cards show a "Forex:" line; the Alerts page renders currency-pair chips in "Which instruments". No `equity_tickers` — equity stays gated (ADR 013 / D17).
- **Phase 3 verification (real delivery + Playwright + SQL, per the alerts/digest standard).** A forex-only rule (no regions, no commodities, `forex_pairs=["EURUSD"]`) dispatched against a live EURUSD signal produced a real Telegram message whose "Which instruments" line showed `EURUSD ↓ · USDJPY ↑ · USDCHF ↑`, with the two pre-existing rules paused so the forex rule was provably the sole match. A forex-only digest preference selected exactly that signal and rendered "forex pairs" + "EURUSD" into both text and HTML. Playwright confirmed the Alerts card renders currency-pair chips and the new modal multi-select round-tripped `["EURUSD","USDJPY"]` through the DB.
- ~~**Known limitation carried forward:** the `/watchlist/[symbol]` drill-down still keys off `COMMODITIES`/`?commodity=` only, so a forex card links to a degraded drill-down.~~ **Closed in phase 4, below.**
- **Phase 4 — watchlist drill-down forex support (`accd468`, `apps/web` only, no migration).** Closes the phase-2/3 carried-forward limitation. `/watchlist/[symbol]/page.tsx` resolves the symbol against `COMMODITIES` then `FOREX_PAIRS` (so `EURUSD` renders "EUR/USD"), ORs `forexPairs` into the "You follow this" check, and — for a forex symbol — fetches correlated signals with a **new, separate** `?forexPair=` query param and reads `currencyPairImpacts` for the per-signal impact chip. `/api/signals` gained that `?forexPair=` param: a `currency_pair_impacts` jsonb-containment filter that exactly mirrors the existing `?commodity=` branch. `?commodity=` keeps its `commodity_impacts`-only meaning everywhere. No `ticker_impacts` — equity stays gated. Verified with Playwright + SQL: `/watchlist/EURUSD` shows "EUR/USD" and lists the real EURUSD signal with a currency-pair chip; `/watchlist/USOIL` behaves exactly as before; `?forexPair=EURUSD` returns the matching signal while `?forexPair=USOIL` returns none. Full technical record: `docs/brain/14_CHANGELOG.md` v0.36.4.

---

## PHASE 10 — DOCS SYNC: COWORK RESEARCH #104–#128, D19, CURSOR PRO SETUP (2026-09-11)

> Narrative summary for this tree. Full technical record: `docs/brain/14_CHANGELOG.md` v0.38.0 and `docs/brain/LIVE_TODO.md`. Docs-only; no application code.

- **D19 / ADR 015** — "Established research company" positioning: never state or imply how recently BBR's real data history began. Framing rule only; does not relax D16 or "build it before you claim it" (#128).
- **LIVE_TODO** — #104–#128 recorded as plans/research only. None marked done. #129 left unmarked until a follow-up Closed, verified line can carry c0b7c0b's SHA.
- **Cursor Pro setup** — repo-root `AGENTS.md` and `.cursor/mcp.json`. Live Supabase project ref confirmed as `evavcgfmemwryggdkjmx`.
- **Briefing** — standing decision #15 + matching "never do" line.

---

## PHASE 13 — STALE SUPABASE PROJECT-REF DOCS PURGE (2026-09-11)

> Docs-only; no application code. Technical record: `docs/brain/14_CHANGELOG.md` v0.45.0.

- Unused Supabase project-ref string removed from remaining markdown. Live ref is `evavcgfmemwryggdkjmx`. Archived `CLAUDE_CONTEXT.md` env URLs now match that live project. No code or config files contained the unused ref.

## PHASE 12 — 5-YEAR WATCHLIST CHART #106 (2026-09-11)

- **#106 (`79c77b4`).** Watchlist symbol drill-down adds a "5-year history" panel below the 90-day chart. Fastify `GET /v1/prices/history-5y/:symbol` calls yahoo-finance2 `chart()` (weekly, 5-year `period1`), cached 15 minutes in memory. Not stored, not scheduled; `price-syncer.ts` untouched. Per-commit evidence: `docs/brain/LIVE_TODO.md`. Technical record: `docs/brain/14_CHANGELOG.md` v0.44.0.

## PHASE 11 — TONIGHT'S SHIPPING BATCH #105–#127 (2026-09-11)

> Narrative summary for this tree. Per-commit evidence: `docs/brain/LIVE_TODO.md`. Technical record: `docs/brain/14_CHANGELOG.md` v0.39.0–v0.43.0. Do not treat PHASE 10's "none marked done" line as current — that was the plan-parking commit.

- **Map / watchlist / backtesting (`f6be851`, then `75d932c`).** #105 map click-modal (wrapping, scrollable React dialog). #107 watchlist first-visit seed of the 8 instruments, then prefs-aware seed + `user_preferences` persist. #108 Backtesting Lab auto-apply + loading state.
- **Auth timeout (`a561690`).** #116 — middleware `getUser()` timeout raised 3s→8s so Vercel no longer aborts a slow Auth call as "temporarily unavailable."
- **Feed filters (`74b815b`).** #124 shared FilterBar (commodity/region/min-severity/time range, incl. 30d) on feed and map. #125 Oil/Grain/Metals desk chips (feed-only, no new schema).
- **Tour + briefing copy.** #119 welcome GIF/video step before Joyride (placeholder asset; real recording still outstanding). #120 plain-language / 4-part / keep-hedging block on `generateAnalysis()` alongside the #103 buy/sell prohibition.
- **Quick-view.** #122 desktop slide-over on Intelligence Feed stream rows. #123 new-tab only on that panel's "View full details"; feed/map/Alerts stay same-tab.
- **Trust + calendar.** #126 `Fresh Xm` tag + live last-24h outlet coverage line. #127 importance/country/category/timezone filters on `/calendar`. Map chokepoint/pipeline layers still gated.

---

## PHASE 12 — #111 AI SIGNAL CHAT, BACKEND HALF (2026-09-11)

> Narrative summary for this tree. Per-commit evidence: `docs/brain/LIVE_TODO.md`. Technical record: `docs/brain/14_CHANGELOG.md` v0.46.0.

- **`apps/backend` only** — the frontend chat panel on the event page is a separate, still-open piece of #111.
- New `GET/POST /v1/signals/:id/chat` (`signal-chat.routes.ts`), registered in `app.ts` the same way as the other route plugins.
- New `ClaudeService.chatAboutSignal()` reuses the same `claude-sonnet-5` model and the same buy/sell/position-sizing/entry-exit prohibition wording as `generateAnalysis()` (#120), plus a chat-specific rule that recognizes and declines personalized position/portfolio-advice questions with a fixed redirect instead of attempting to answer.
- New `signal_chat_messages` table (migration `20260911180000_signal_chat_messages.sql`), same user-owns-their-rows RLS convention as `alert_rules`/`watchlist_entries`/`saved_signals`.
- POST gates on plan tier (`403 premium_required` below `pro`, passes for everyone today) and a custom 30-messages/24h per-user counter (`429 rate_limited`) — no rate-limit dependency added.
- Verified live on the standing test account against a real signal: an on-topic question returned a grounded answer citing that signal's actual severity/confidence figures; a personalized-position question ("I hold 200 barrels of WTI...") was declined with the exact specified redirect, not answered. Both turns confirmed written to `signal_chat_messages` via direct SQL, then removed (test data).

---

## PHASE 13 — #111 AI SIGNAL CHAT, FRONTEND HALF — FEATURE COMPLETE (2026-09-11)

> Narrative summary for this tree. Per-commit evidence: `docs/brain/LIVE_TODO.md`. Technical record: `docs/brain/14_CHANGELOG.md` v0.47.0.

- **`apps/web` only** — completes #111 (backend shipped in PHASE 12 above).
- New `SignalChatPanel` (`components/signals/SignalChatPanel.tsx`), file-location convention matched to `SignalQuickView.tsx` (#122). Wired into the event detail page directly below the existing Full Analyst Briefing / Impact Breakdown sections, which are untouched. Styling reuses the page's own CSS-variable tokens rather than inventing a new visual language; the loading spinner reuses the exact pattern already shipped for #108's Backtesting Lab.
- New same-origin proxy routes `app/api/signals/[id]/chat/route.ts` (GET+POST), following the exact auth-forwarding pattern already used by `api/telegram/connect-code/route.ts` — resolve the session server-side, forward the access token as a Bearer header to `apps/backend`, pass the backend's status/body straight through so `403 premium_required` / `429 rate_limited` reach the panel unchanged.
- Panel behavior: fetches history on mount with an explicit empty state, optimistic user-message append with rollback on send failure, plain-language copy for the 403/429 cases, and an always-visible (non-dismissible) disclaimer under the input.
- Playwright-verified end-to-end on the standing test account: empty state, a real grounded reply to an on-topic question, the disclaimer visible throughout, and the same conversation still present after a full page reload (proves it reads from the backend, not local state).
- Also uncovered and worked around an unrelated Next.js 16 Turbopack dev-mode bug during verification: the dev server would not hydrate at all when reached via `127.0.0.1` (Chromium's Origin header on the HMR WebSocket gets treated as cross-origin, stalling the React debug channel). Using `localhost` instead resolves it for local Playwright runs; no application code was changed for this.

---

## PHASE 14 — #53 COMMODITY_IMPACTS HISTORICAL BACKFILL (2026-09-11)

> Narrative summary for this tree. Per-commit evidence: `docs/brain/LIVE_TODO.md`. Technical record: `docs/brain/14_CHANGELOG.md` v0.48.0. The production UPDATE already ran; 8733677 ships the one-time script for reproducibility.

- One-time `apps/backend/src/scripts/backfill-commodity-impacts.ts` (not a cron) reuses `ClaudeService.classifyEvent()` (Haiku) and writes only `commodity_impacts`.
- Before: 767 filled / 2,057 empty. After: 1,634 filled / 1,195 empty. 201 remaining because Anthropic credit exhausted mid-run (not written; re-run after credit restore).

## PHASE 15 — #121 BACKEND HALF: SIGNAL_OUTCOMES + OUTCOME-TRACKER WORKER (2026-09-11)

> Narrative summary for this tree. Per-commit evidence: `docs/brain/LIVE_TODO.md`. Technical record: `docs/brain/14_CHANGELOG.md` v0.49.0.

- New table `signal_outcomes` (migration `20260911190000_signal_outcomes.sql`) + daily worker `apps/backend/src/workers/outcome-tracker.ts` (cron `0 5 * * *`) permanently record predicted-vs-actual commodity direction 48h after each signal's `event_date`, so a future `/accuracy` page reads stored results instead of live-recomputing against the 90-day-retained `commodity_prices` table. Public read, service-role write only.
- Backfilled to 2,965 rows against production (1,586 signals, 298 pairs skipped for missing price data, 0 errors).
- Caught and fixed a real bug before committing: legacy pre-#87 `EURUSD`/`USDRUB` `commodity_impacts` entries have no forex price history before 2026-09-09, so an unbounded closest-price search was clamping to a distant point and fabricating false "flat" outcomes (349 of a first-pass 3,263 rows). Fixed with a 24h max-distance guard; data wiped and re-run clean.
- Frontend `/accuracy` page itself is still open — not part of this half.

## PHASE 16 — #121 FRONTEND HALF: GET /V1/ACCURACY + PUBLIC /ACCURACY PAGE (2026-09-11)

> Narrative summary for this tree. Per-commit evidence: `docs/brain/LIVE_TODO.md`. Technical record: `docs/brain/14_CHANGELOG.md` v0.50.0.

- New public (no-auth) `GET /v1/accuracy` aggregates `signal_outcomes` (never live-recomputes) into overall + per-asset hit rate, avg move when correct, and sample size, always returned together; per-asset rows below 20 scored predictions ("not enough history yet") instead of a misleading percentage. A separate `volatile_neutral_summary` reports how often volatile/neutral calls saw a real (≥2%) move, kept fully apart from hit rate.
- New public `/accuracy` page — no login required, matches the existing `/status`-style dark terminal aesthetic — renders all of the above together plus a permanent, non-dismissible past-performance disclaimer and the plain-language date range. Deliberately has no "top signals"/"best calls" highlight list anywhere, per a hard product rule.
- Found and fixed a real latent bug while verifying: Supabase `.in()` filters with real UUIDs throw past ~400 items (a URL-length limit, not flakiness) — this had also silently broken part of last session's `outcome-tracker.ts` backfill. Both now chunk at 200.
- Verified against production: overall and per-asset (USOIL) numbers hand-checked against direct SQL and matched exactly; real rendered page screenshotted with real, non-placeholder numbers.

## PHASE 17 — CLASSIFICATION TRUST/RELIABILITY FIXES (2026-09-12)

> Narrative summary for this tree. Per-commit evidence: `docs/brain/LIVE_TODO.md`. Technical record: `docs/brain/14_CHANGELOG.md` v0.51.0. Decision record: `10_DECISIONS.md` ADR 016 / D20.

- Direct production investigation found `ClaudeService.heuristicClassify()` assigning severity 8/9 on bare keyword matches with no relevance judgment. Two confirmed real false positives (both confidence 0.76, matching only the heuristic formula's output set): an Oregon military-radar-site permitting story scored 8 on "military"; a personal Navy memoir scored 9 on "war".
- Heuristic severity now hard-capped at 6 — severity 7/8/9 can only come from a real, successful Claude classification going forward.
- New `signals.classification_method` column (`claude`|`heuristic`) set by `classifyEvent()` at write time, written by every live signal-creation path, and surfaced in the signals API responses. Historical rows best-effort backfilled via a separate `classification_method_inferred` flag (confidence-pattern match, not an authoritative reclassification): 1,722 marked `heuristic`, 1,124 left unknown.
- `isRelevantEvent()` pre-filter investigated and confirmed to run uniformly before `classifyEvent()` regardless of which path classifies the event — not implicated in this bug, no change made.
- Claude/Anthropic API calls now logged to `service_health_events` — previously only ingestion sources had health tracking.
- `POST /v1/signals/:id/chat` now wraps `chatAboutSignal()` in try/catch, returning `503 ai_temporarily_unavailable` instead of a generic 500 on an unexpected error.

## PHASE 18 — SIGNALCHATPANEL VISUAL PASS + HEURISTIC FLAG + 503 COPY (2026-09-12)

> Narrative summary for this tree. Per-commit evidence: `docs/brain/LIVE_TODO.md`. Technical record: `docs/brain/14_CHANGELOG.md` v0.52.0.

- Visual/layout pass on `SignalChatPanel` after Prompt O's `classification_method` column and `503 ai_temporarily_unavailable` shipped. Same component, same backend contract.
- Step 0 real screenshots (1440 / 768 / 390) found dead Tailwind tokens, 9–10px type, a truncated tablet composer, and 503 falling through to a generic error. 390px remaining crush is the dashboard's fixed 256px sidebar, not changed this pass.
- Heuristic signals now show "This signal was auto-classified — Claude analysis is temporarily unavailable." 503 renders "BBR's AI service is temporarily unavailable — try again shortly."

## PHASE 19 — #111 AI USAGE GOVERNANCE + CITED CHAT (2026-09-12)

> Narrative summary for this tree. Per-commit evidence: `docs/brain/LIVE_TODO.md`. Technical record: `docs/brain/14_CHANGELOG.md` v0.53.0. Decision: D23 / ADR 019.

- Two independent UTC-day Anthropic ceilings (ingestion vs chat). Chat gated by `CHAT_ALLOWED_EMAILS` (fail closed). Daily 30-msg cap fails closed; 5/5min burst. Cheap relevance pre-check before Sonnet. Cited replies may only use handed source URLs. Mocked tests only — no live Anthropic calls.

## PHASE 20 — #111 CHAT QUALITY FIXES: MID-SENTENCE CUTOFF + MARKDOWN RENDERING (2026-09-12)

> Narrative summary for this tree. Per-commit evidence: `docs/brain/LIVE_TODO.md`. Technical record: `docs/brain/14_CHANGELOG.md` v0.54.0.

- Live testing after #134's governance audit found two quality bugs: replies could cut off mid-sentence, and markdown wasn't rendered. `max_tokens` stays 600.
- `chatAboutSignal()` trims a reply back to its last complete sentence only when Anthropic reports `stop_reason === "max_tokens"`. System prompt adds a ~180-word length instruction and a markdown-formatting instruction, and strengthens (does not replace) the sources-section instruction to fire reliably. #134's budget breakers, allowlist, relevance check, burst limiter, and `sanitizeCitedChatReply()` untouched.
- `SignalChatPanel` now renders the assistant answer text through `react-markdown`, restricted to paragraphs/emphasis/lists — no links or images, so the real Sources list stays the only clickable-link surface.

## PHASE 26 — #138 FULLY CLOSED: VOICE GUIDE + REMAINING LEAKS (2026-09-13)

> Narrative summary for this tree. Per-commit evidence: `docs/brain/LIVE_TODO.md`. Technical record: `docs/brain/14_CHANGELOG.md` v0.59.1. Standing rule: D24 / ADR 020.

- Empty/error copy must be a fixed honest sentence; never interpolate provider strings.
- Next.js BFF `apiErrorLogged()` logs the raw detail and returns a generic `message`.
- Settings, auth env-leak, confirm bridge, feed `fallbackReason`, mutation toasts, admin service-status.

## PHASE 25 — #138 PHASE 2 ERROR-COPY INTEGRITY (2026-09-13)

> Narrative summary for this tree. Per-commit evidence: `docs/brain/LIVE_TODO.md`. Technical record: `docs/brain/14_CHANGELOG.md` v0.59.0.

- Missing-client toasts on alerts / event-detail / DiscordConnect use honest account-connect copy; technical `"Supabase client not available"` is `console.error` only.
- Ingestion degraded banner no longer interpolates the internal Upstash `reason`. Accuracy/metrics pages no longer interpolate `{error.message}`.
- Middleware "Authentication is temporarily unavailable" left as-is (fires only on the 8s `getUser()` timeout). TelegramConnect / CommandPalette load errors stay query-internal.

## PHASE 24 — #137 EVENT-PAGE TRUST/UX COPY (2026-09-13)

> Narrative summary for this tree. Per-commit evidence: `docs/brain/LIVE_TODO.md`. Technical record: `docs/brain/14_CHANGELOG.md` v0.58.0.

- Chat history load uses typed `HistoryErrorCode` copy (401 / early-access / server / network) instead of one "please reload" sentence.
- PROJECTED IMPACT no longer shows "(+0.0%)" on a flat live refresh; "CREATE SEVERE ALERT" is gated on severity ≥7.
- ANALYSIS-tab "Confirmed by N source(s)" box removed. Full-briefing empty state is severity-gated, not "restoring capacity."

## PHASE 23 — #53 COMMODITY_IMPACTS REMAINDER BACKFILL COMPLETE (2026-09-12)

> Narrative summary for this tree. Per-commit evidence: `docs/brain/LIVE_TODO.md`. Technical record: `docs/brain/14_CHANGELOG.md` v0.57.0.

- Historical `commodity_impacts` backfill finished. Final: 2,891 signals, 1,678 filled / 1,213 Haiku-classified empty. No application code changed.

## PHASE 22 — DISCORD ALERT CHANNEL (2026-09-12)

> Narrative summary for this tree. Per-commit evidence: `docs/brain/LIVE_TODO.md`. Technical record: `docs/brain/14_CHANGELOG.md` v0.56.0.

- Discord is a webhook-URL paste, not a bot. `user_channels` gains `discord_webhook_url` + `discord_connected_at`; existing `user_channels_all_own` covers them. Dispatcher POSTs `{ content }` (2000-char cap) on `channel === "discord"`.
- Settings NOTIFICATIONS: `<DiscordConnect />` (Save / Test / Disconnect) immediately after Telegram. Test goes through authenticated `POST /api/discord/test`.
- `/alerts` create-rule modal now has Telegram / Discord / Slack checkboxes, defaulting to connected channels.

## PHASE 21 — #133 MOBILE DASHBOARD SHELL + #112 TELEGRAM CONNECT UX (2026-09-12)

> Narrative summary for this tree. Per-commit evidence: `docs/brain/LIVE_TODO.md`. Technical record: `docs/brain/14_CHANGELOG.md` v0.55.0.

- Dashboard shell at 390px is no longer crushed by a hardcoded 256px sidebar. Below `md` the sidebar is an off-canvas drawer (hamburger in TopBar, backdrop dismiss). At `md`+ the 256px push is unchanged.
- Telegram connect UX: header `forum` icon + contextual prompt after 3 signal-detail views. Dismissed state is `profiles.notification_prompt_dismissed_at` (server-side). Existing Settings `<TelegramConnect />` stays the manage/disconnect home. Discord not built.
