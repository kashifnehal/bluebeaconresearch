# 05_API.md — Fastify REST API Architecture & OpenAPI Specifications

> **📍 Doc status — current as of 2026-09-26** for `/docs`, `sort=relevance`, the `sort=severity` ordering fix, and BFF-reads-Supabase. `claude/23_TODO.md` is not in this repo.
>
> ⚠️ UPDATED 2026-12-12 (TASK HEALTH-3 Part 1, `apps/web`) — `getRouteSupabaseClients()` (`lib/supabase-server.ts`) used to build a brand-new Supabase auth client on every call. `proxy.ts`'s `PROTECTED` list excludes `/api/*` by design (2026-08-28 incident), so every API route authenticates on its own — when several of them see the same expired session at once (a dashboard firing `/api/signals`, `/api/prices`, `/api/cot`, `/api/alerts/recent`, `/api/signals/pulse`, `/api/signals/driver-breakdown` in parallel, or `/how-it-works`'s 3 concurrent `getStatsClient()` calls within one render), each independent client instance raced to refresh the SAME Supabase refresh token, and GoTrue 409'd every loser ("Too many concurrent token refresh requests"). `@supabase/auth-js`'s own per-instance refresh de-dupe (`refreshingDeferred`) never got a chance to run because each call got its own instance. Fix: calls now share one cached client (10s TTL) keyed by the exact `sb-*-auth-token` cookie value(s) presented, so concurrent callers with the same session reuse one client and its one in-flight refresh. No change to `proxy.ts`, cookie names, or the public API of `getRouteSupabaseClients()`. See `docs/brain/LIVE_TODO.md` for the full diagnosis.
>
> ⚠️ UPDATED 2026-11-30 (TASK W8 Part 1, `apps/web`) — `GET /api/signals/attribution` now returns at most **2** results (was 10), matched on a direct asset tag only — the same-region/`event_category IS NOT NULL` candidate-widening is removed. Results sort by proximity in time to the clicked point (closest first), tying on higher severity; the old asset/direction/recency/severity weighted score is gone. Near-duplicate titles (lower-cased, punctuation stripped, first 50 characters equal) collapse to the one closer in time before the 2-result cap applies. New: the route also reads the earliest stored signal's `event_date` (ordered, `limit(1)`, wrapped in a 2s `withTimeoutOrFallback`, falling back to the measured constant `2026-08-10T10:20:50Z`) and returns `{ results: [], noRecordBefore: <iso> }` — skipping the Phase 2 backfill call entirely — when the clicked timestamp predates it. See the full section below and `06_COMPONENTS.md` for the renamed/extracted frontend panel.
>
> ⚠️ NEW 2026-11-17 (TASK BE-DB-RES1 Part 3, `apps/backend`, `8a19fec`) — new `GET /v1/admin/db-probe-history?limit=N` (default 288, max 2016), same founder-email-allowlist admin guard as `GET /v1/admin/service-health`. Returns `{ data: { entries, summary } }` where `entries` is the raw `{ at, ok, ms, error? }` probe history (newest first) read straight from Redis list `db-health:history` (written by `lib/db-unreachable-alert.ts`'s `checkDatabaseReachable()`), and `summary` is `{ count, failures, p50_ms, p95_ms, longest_failure_streak }` computed in `routes/admin.ts`'s exported `summarizeDbProbeHistory()`. No database query — this must keep working while the database itself is unreachable. Empty/missing Redis returns empty entries and an all-zero summary, never a 500.
>
> ⚠️ UPDATED 2026-11-09 — `GET /api/signals/:id` (`apps/web`), on a 200, also records Server-Timing steps `signal_row` (same clock as `signal`) and `stream_rest` (from just after the signal row until the response), still only when `SERVER_TIMING` is exactly `true`. The earlier step list is otherwise unchanged. The event page no longer calls this route from the browser for its main payload; a server component reads the signal row for the first HTML and calls this handler in-process for the rest. Body, status codes, and the 6000 ms optional-read budget are unchanged.

> ⚠️ UPDATED 2026-11-09 — `GET /api/signals` with a search string and `sort=relevance` (no explicit `window`) keeps `total` on the same default time window as the rows and may include `olderMatches` for hits outside that window. The command palette uses that field.

> ⚠️ UPDATED 2026-11-09 — `GET /vendor/maplibre/:file` serves `maplibre-gl-worker.mjs` and `maplibre-gl-shared.mjs` from the installed `maplibre-gl` package. Any other name is 404. The map page and the event-location map set the worker URL to `/vendor/maplibre/maplibre-gl-worker.mjs`. The ArcGIS basemap URL and attribution are unchanged.

> ⚠️ UPDATED 2026-11-09 — `GET /api/signals`, `GET /api/alerts/recent`, and `GET /api/signals/source-stats` (`apps/web`) now all send `Cache-Control: private, no-store` on every response (every branch, via a thin `GET` wrapper around each route's existing handler, now renamed `handleGet`). Superseds the 2026-10-16 line below that just said these were "not edge-cached" — they had no explicit header before this. All three read the requester's own session (`getRouteSupabaseClients`) and branch on it: `/api/signals` returns an empty feed when logged out in production and narrows results per user with `?personalized=true`; `/api/alerts/recent` is filtered to that user's own `alerts_sent` rows; `/api/signals/source-stats` returns 401 when logged out in production. None of the three are safe for a shared/public cache. `GET /api/calendar/values` and `GET /api/calendar/feed` were checked and already send their own correct `public, s-maxage=...` headers — unchanged. `GET /api/prices` unchanged.

> ⚠️ UPDATED 2026-11-09 (TASK W2-DB) — `GET /api/signals`'s internal `buildFilteredQuery()` now selects an explicit column list (every field the response maps into a `Signal`) instead of `"*"`, and `count: "exact"` is opt-in per call instead of always requested. The default (no `window`) tiered-fallback loop still requests it (drives the real `MIN_FEED_FILL` widen-or-stop decision); the archive/cursor-pagination-chunk row fetches no longer do (they discarded it); the three count-only call sites (`archiveCountQ`, cursor-pagination `fullTotalRaw`, search-window `allCountRaw`) now use `head: true` + `columns: "id"` instead of a full row select. Response shape, status codes, and every existing query param are unchanged. `GET /api/alerts/recent` is unaffected (unchanged in this task). `NotificationPanel`/`useSignalFeed`/watchlist-prices/alerts-page/`PriceTicker` polling now pauses while the tab is hidden and stops when signed out (client-side only, no route change).

> ⚠️ UPDATED 2026-10-17 — `GET /api/health` (`apps/web`) is public, unauthenticated, and unmetered. It returns HTTP 200 and `{"status":"ok"}` with `Cache-Control: no-store`. No database, Upstash, or other service call. `apps/web/proxy.ts` lists `/api/health` in `PUBLIC_UNMETERED` and does not send it to login.

> ⚠️ UPDATED 2026-10-17 — `GET /api/ingestion/status` (`apps/web`) adds `newestStoredArticleAt` for an admin: the newest `raw_events.created_at`, or null when that read fails, times out at 5000 ms, or no service client exists. 5000 ms is an engineering choice with no outside source. The read runs beside the Redis `pipeline:last_run` read. `status`, `cronIntervalMinutes`, `degraded`, and `reason` stay as they were. The route stays admin-only.

> ⚠️ UPDATED 2026-10-16 — `GET /api/signals/:id` calls `public.get_event_price_bundle` as soon as the signal row is read. The function is written in `20261016180000_get_event_price_bundle.sql` and is not applied. A missing function (`PGRST202` or "Could not find the function") keeps the three `commodity_prices` reads per commodity impact. Any other function error returns no quotes and adds `price_at_signal` to `degraded`. The `price_at_signal` Server-Timing name is unchanged. No speed claim.
>
> ⚠️ UPDATED 2026-10-16 — `GET /api/prices` (`apps/web`) 200 responses send `Cache-Control: public, s-maxage=30, stale-while-revalidate=60`. 4xx and 5xx do not. `GET /api/signals` is not edge-cached (`personalized=true` filters by that user's `user_preferences`). `GET /api/alerts/recent` is not edge-cached (rows are filtered by `user_id`). `GET /api/signals/:id` starts the media-caveat read when the client exists and the outcome-row read when the asset list is known, overlapping the raw-event, history, related, and quote reads. Baselines still wait for the outcome rows. Server-Timing step names are unchanged.

> ⚠️ UPDATED 2026-10-16 — Read-only `apps/web` GETs verify the access token locally with `getClaims()`. A banned or deleted user keeps read access until their access token expires (the token lifetime set in Supabase Auth). `getUser()` checks the Auth server on every call and stays on writes, admin routes, settings, billing, telegram linking, and account routes.

> ⚠️ UPDATED 2026-10-16 — `GET /api/ingestion/status` (`apps/web`) requires the same admin email allowlist as the admin pages (`isAdminEmail`). A missing session or a non-admin user gets 404. The JSON body is unchanged for an admin. The route is no longer listed as a public endpoint in `apps/web/proxy.ts`.

> ⚠️ UPDATED 2026-10-16 — `GET /api/signals/:id` runs three `commodity_prices` reads per commodity impact. Flag time and latest start with the other optional reads. The report-time quote starts once the earliest raw-event stamp is known. The 6000 ms budget and the `price_at_signal` degraded name are unchanged. The query count is unchanged.

> ⚠️ UPDATED 2026-10-16 — `GET /api/signals`, when the handler throws and there is no cached payload, still returns 200 and the body `{ signals: [], nextCursor: null, total: 0, degraded: true }`. The cached handler-exception path is unchanged (`fallback: true`, `fallbackReason: "handler-exception"`).

> ⚠️ UPDATED 2026-10-16 — `GET /api/signals/:id` stops waiting after 6000 ms on raw events, historical comparisons, related events, and price lookups, started together (`426de2c`). A skipped part comes back empty and is named in `degraded`. The signal row is still required. A skipped Server-Timing step uses `desc="skipped"`.

> ⚠️ UPDATED 2026-10-15 — `GET /api/signals/pulse?symbol=` counts signals BBR published for one known symbol. `created_at` is the publish time. The last 24 hours are `[now−24h, now]`; the prior 24 hours are `[now−48h, now−24h)`. `changePct` is null when the prior count is 0. `peakHourUtc` is null when the last window is empty. Up, down, and other use the impact whose asset is that symbol, over the last 24 hours only. A commodity or news-only symbol filters `commodity_impacts`. A forex symbol filters both impact columns and counts each signal once. An unknown symbol is `400`. Rate-limit, database, missing-client, and production-unauthenticated failures return `200` with `error` and no counts.

> ⚠️ UPDATED 2026-10-15 — `GET /api/signals/:id` (`apps/web`) adds `firstReportAt`, `firstReportKind` (`publisher` | `gdelt_seen` | null), `firstFetchedAt`, and per impact `priceAtFlagged` / `priceAtFlaggedDate`. `priceAtSignal` is the latest `commodity_prices` row at or before the earliest linked report time (`firstReportAt`, else the signal `event_date`). `priceAtFlagged` is the latest row at or before `signals.created_at`. `currentPrice` is unchanged. The `raw_events` select includes `source`. Server-Timing step names are unchanged; the flag-time quote is inside `price_at_signal`.
>
> ⚠️ UPDATED 2026-10-15 — `GET /api/signals/driver-breakdown` accepts an underscore in `symbol` (`^[A-Z0-9_]+$`) and still returns `400` unless the symbol is in `COMMODITIES`, `NEWS_ONLY_COMMODITIES`, or `FOREX_PAIRS`. `GET /api/signals` uses the same charset for `commodity`, `forexPair`, and saved preference symbols before they go into the `.or()` filter. `GET /api/signals/attribution` still requires `^[A-Z0-9]+$` on `asset`.
>
> ⚠️ UPDATED 2026-10-15 — `GET /api/signals/:id` (`apps/web`) adds a `Server-Timing` header only when `SERVER_TIMING` is exactly `true`. Body, status codes, and queries are unchanged. This route does not call the rate limiter. Steps are `auth`, `signal`, `raw_events`, `historical`, `related`, `price_at_signal`, `outcomes` (`hit`/`miss`/`inflight`/`skip`), `prices` (`hit`/`miss`/`open`/`skip`), `baselines` (`timeout`/`ok`/`skip`), `media`, `response`. Durations are whole milliseconds. No ids or account data. The host variable was not set in `5879fc5`.
>
> ⚠️ UPDATED 2026-10-14 — `GET /v1/prices/history-5y/:symbol` returns `404 { error: "no_price_data", symbol }` for a commodity whose `provider` is `"none"` (`VEG_OILS`, `SOYBEANS`, `SUGAR`, `COFFEE`, `COCOA`, `ALUMINIUM`, `NICKEL`) and does not call Yahoo. Priced symbols and forex pairs are unchanged. `GET /api/prices` (`apps/web`) still bounds its Redis fallback to the 18 priced symbols.
>
> ⚠️ UPDATED 2026-09-19 — Fastify Swagger UI at `/docs` is **not** public. It registers only when `NODE_ENV` is `development` or `test`. Production previously served unauthenticated OpenAPI at `https://api.bluebeaconresearch.com/docs`. Auth hook no longer skips `/docs` in production. Global rate limit remains `@fastify/rate-limit` 60/min in-memory (see `apps/backend/src/app.ts`).
>
> ⚠️ UPDATED 2026-09-13 (#138) — Fastify `/v1` unchanged. Next.js BFF `apiErrorLogged()` no longer forwards provider `.message` in the JSON `message` field (see `apps/web/lib/api-response.ts`).
>
> ⚠️ UPDATED 2026-09-28 (#216) — both `GET /api/signals` and `GET /api/signals/:id` now map a new `invalidationCondition` field (null-safe, same pattern as `marketMechanism`/`materialityReasoning`) from `signals.invalidation_condition`. Surfaced in the UI on the event detail Analysis tab only (ADR 032/D36).

This document details every REST endpoint in `apps/backend/src/routes`, including HTTP methods, authentication requirements, rate limiting thresholds, request/response payload schemas, and client consumers.

---

## 1. Fastify Server Setup & Middlewares

- **Base URL**: `http://localhost:3001` (Dev) / `https://api.bluebeaconresearch.com` (Production)
- **Framework**: Fastify `v5.8.2` with `@fastify/cors` and `@fastify/swagger` (Swagger UI `/docs` is local/test only as of 2026-09-19; not a public developer portal)
- **Auth Guard**: `apps/backend/src/middleware/auth.ts` verifies Supabase JWT `Authorization: Bearer <token>` or `x-api-key: <hash>`
- **Plan Guard**: `apps/backend/src/middleware/plan-guard.ts` checks user plan tier (`free`, `analyst`, `pro`, `api`)

---

## 2. Comprehensive Endpoint Index

### 2.1 Signal Intelligence Endpoints

#### `GET /api/signals`

- **Description**: Fetches paginated tactical intelligence signals.
- **Auth**: Required (Bearer JWT or API Key).
- **Query Params**:
  - `severity` (`number`, optional, e.g. `7`): Min severity threshold.
  - `minSources` (`number`, optional, 2026-09-30): Min `sources_count` — `.gte("sources_count", minSources)`, same pattern as `severity`. Also added to Fastify `GET /v1/signals`'s zod `querySchema` (`apps/backend/src/routes/signals.ts`). Surfaced as a "Min sources" select in `FilterBar.tsx` (`FilterBarValue.minSources`, default `1` = no filtering), shared by the dashboard feed and the map.
  - `eventCategory` (`string`, optional, W2-FEEDUX/claude-278 4.2): one of the 9 `EventCategory` values (`EVENT_CATEGORY_VALUES`, `packages/shared`) or the literal `"uncategorized"`. `"uncategorized"` → `.is("event_category", null)`; a real category → `.eq("event_category", value)`; anything else unrecognized is silently ignored (same pattern as an invalid `window`), not a 400. Applied inside `buildFilteredQuery()` alongside `severity`/`minSources`/`region`, so it composes with every window/pagination branch unchanged — no change to the recency+severity ranking, the severity floor, or pagination. Also added to Fastify `GET /v1/signals`'s zod `querySchema` (`z.enum([...9 values, "uncategorized"])`, `apps/backend/src/routes/signals.ts` — that route hardcodes the 9 literals rather than importing `@blue-beacon-research/shared`, same reason `relevance-rank.ts` does, see that file's own note). Surfaced as `CategoryChips.tsx` on the dashboard only (`FilterBarValue.eventCategory`, default `null` = All); the map page carries the field (shared `FilterBarValue`) but never renders the chip row or sends the param. Required because classifier coverage on `event_category` is low today (roughly half of recent signals, almost none of the older ones) — "Uncategorized" is a real, expected filter state, not an edge case.
  - `commodity` (`string`, optional, e.g. `USOIL`): Target symbol. A comma-separated list is split, and each token must match `^[A-Z0-9_]+$` (2026-10-15; was `^[A-Z0-9]+$`) or it is dropped. Same charset on `forexPair` and on saved `commodities` / `forex_pairs` used by `personalized=true`.
  - `region` (`string`, optional, e.g. `Middle East`).
  - `window` (`string`, optional): signal lifecycle filter. Allowed values:
    - *(default, no `window` param)* → **2026-09-29 tiered feed-fill fallback, page 1 only**: tries `event_date >= 24h` first; if the candidate count (matching all other filters) is below `MIN_FEED_FILL` (12), re-queries at 72h, then 7d, and stops there — never widens past a week. Response gains `resolvedWindow: "24h" | "72h" | "7d"` (which tier actually got used) and `justIn: Signal[]` (top 5 of that same candidate set by `event_date` DESC, pure recency, ids excluded from `signals` so nothing double-counts) — both fields present only on this default path, omitted for every explicit `window` value below. **Beyond page 1 (2026-09-29, v0.125.0): the time cutoff no longer applies at all.** Pagination past page 1 draws from the full `is_active=true` + `severity`(param) set via a real DB keyset cursor on `(event_date, id)`, not this tiered window — see the `page` param row below. Supersedes the 2026-09-28 fixed-24h-cutoff behavior (previously: real `event_date >= 24h` cutoff, full stop; before that, `event_date >= 24h OR is_active = true`, an unbounded no-op since `is_active` is true on 100% of rows).
    - `latest` → same default tiered behavior described above (this value maps to the same unnamed-`window` branch).
    - `24h` → published within the last 24 hours only.
    - `7d` → published within the last 7 days.
    - `30d` → published within the last 30 days.
    - `all` → no date restriction at all (explicit "show everything").
    - `active` → currently active signals regardless of publish age (`is_active = true`, unaffected by the 2026-09-28 default-window fix).
  - `search` (`string`, optional, min 3 chars): `ilike` OR across `title`/`summary`/`country`/`event_type`. Previously undocumented — added here alongside `sort` below. **`mode=archive` restricts this to `title`/`summary` only.**
  - `sort` (`string`, optional, default `"severity"`): **2026-09-28** — `"severity"` (the default, and any unrecognized value) now goes through the same recency+severity blend as `"relevance"` (`relevanceRankScore`, `apps/web/lib/signal-relevance-rank.ts`) — a candidate set is fetched, re-ranked in application code, then paginated, replacing the previous pure `severity desc, created_at desc` DB order. This was itself a fix (2026-09-26, claude/229/86, commit `20e0050`) of an earlier bug where the default was actually `event_date desc, severity desc, created_at desc` (recency-first despite the name). `"newest"` (`event_date desc, created_at desc`) and `"confidence"` remain the two pure, non-blended orders. Archive mode always emits `event_date DESC, id DESC` regardless.
  - `mode` (`"archive"`, optional, 2026-09-29, v0.126.0): opt-in archive/search lookup used by `/archive`. **No severity floor** unless `severity` is also sent; **no recency/`window` cutoff**; optional `from`/`to` (`YYYY-MM-DD`, inclusive UTC day bounds on `event_date`); `search` is title/summary only. Pagination is a keyset cursor on `(event_date, id)` (`lib/signal-archive.ts` — opaque `page` token, `{d, id}` only, not the feed's `{d,id,t,n,j}` relevance cursor). Existing feed/`window`/`sort=newest` (watchlist) callers omit `mode` and are unchanged.
  - `from` / `to` (`YYYY-MM-DD`, optional, archive mode only): inclusive date range on `event_date`.
  - `limit` (`number`, default `50`, max `100`).
  - `offset` (`number`, default `0`).
  - `page` (default `1`): pagination token, semantics depend on the request. For an explicit `window` value, or `sort=newest`/`sort=confidence`, it's a plain page number (`.range()`-based), and `nextCursor` in the response is `String(page+1)` or `null`, exactly as before. For the **default (no `window`) relevance-sorted view specifically (2026-09-29, v0.125.0)**, page 1 ignores this param (always the tiered fallback above); every page after that, `page` is instead an **opaque cursor** — a base64url-encoded `{d, id, t, n, j}` (`FeedCursor` in `route.ts`: keyset position, reference "now" snapshot, cumulative-shown count, "Just In" ids to skip) that the client must pass back verbatim from the previous response's `nextCursor`, never construct itself. `total`/`hasMore` on this path reflect the real unrestricted `is_active`+severity count, not the tiered window's. New `oldestEventDate` (string ISO, or omitted) — present only once this path's cursor pagination has genuinely exhausted the matching set, for an honest "reached the earliest signal on record" UI state instead of implying there's no more news.
  - `personalized` (`"true"`, optional, default **off**) — #81 "My Feed". When the caller is authenticated **and** has saved preferences, narrows the feed to signals overlapping their saved `regions`, `commodities`, **or `forex_pairs`** (the last added by #87 phase 2, `55df380`, 2026-09-09 — matched against `signals.currency_pair_impacts` with the same jsonb-`@>` containment used for `commodity_impacts`, folded into one combined `OR`). No user or no saved prefs → no-op, full feed returned. Personalized payloads are **never** written to the per-query process cache. Response adds `personalized` (boolean — whether the narrowing was actually applied).
- **Response `200 OK`**:
  ```json
  {
    "signals": [
      {
        "id": "uuid",
        "title": "Red Sea Missile Engagement Near Tanker",
        "summary": "Anti-ship missile fired near commercial oil tanker in Bab-el-Mandeb Strait.",
        "ai_analysis": "Claude 3.5 Sonnet analysis detailing supply line risk...",
        "severity": 9,
        "confidence": 0.94,
        "country": "Yemen",
        "region": "Middle East",
        "lat": 12.5,
        "lng": 43.3,
        "commodity_impacts": [
          { "asset": "USOIL", "direction": "up", "confidence": 0.85 }
        ],
        "currencyPairImpacts": [
          { "asset": "USDRUB", "direction": "up", "confidence": 0.72 }
        ],
        "classification_method": "claude",
        "media_impact_entity": null,
        "is_breaking": true,
        "created_at": "2026-08-04T12:00:00Z",
        "updated_at": "2026-08-04T12:15:00Z",
        "eventDate": "2026-08-04T11:45:00Z"
      }
    ],
    "total": 1,
    "fallback": false,
    "fallbackReason": null,
    "fallbackLastUpdated": null
  }
  ```
> ⚠️ UPDATED 2026-08-19 — Two caveats on the `ai_analysis` field above: (1) Anthropic API credit is currently exhausted, so a heuristic classifier fallback is generating this content, not live Claude; (2) for severity ≥7 signals specifically, this field was found completely unpopulated (0 of 423 signals, ever) due to a dormant-BullMQ-queue wiring bug, fixed 2026-08-19 by wiring `generateSignalAnalysis()` inline into the collectors and reconciliation worker.
> ⚠️ UPDATED 2026-09-12 — new field `classification_method` (`"claude"` | `"heuristic"` | `null` for pre-existing unbackfilled rows) reflects which caveat above actually applied to this specific row. As of this date, heuristic-path severity is hard-capped at 6 — a `"heuristic"` row will never show severity > 6. See `10_DECISIONS.md` ADR 016 and migration `20260912000000_signals_classification_method.sql`.
> ⚠️ UPDATED 2026-09-13 (#142) — `media_impact_entity` (`string` | `null`) is the matched `media_impact_watchlist.entity_name` when the story's statement is attributable to a sourced communicator; null otherwise. Next.js `/api/signals` and `/api/signals/:id` also attach `mediaImpactCaveat` (short first-sentence caveat from the watchlist) for the `[Media-Impact]` tag. Not a forecast.
> ⚠️ UPDATED 2026-09-13 (#143) — Next.js `/api/signals` and `/api/signals/:id` now also map `eventCategory` / `marketMechanism` / `isPreview` (and `:id` now includes `currencyPairImpacts`) so the MARKET IMPACT ASSESSMENT box can render them. Fastify `/v1` already returned these via `select("*")` from #141; this is the BFF mapping only.
> ⚠️ UPDATED 2026-09-20 (#143 leftover) — `/api/signals/:id` now also maps `novelty` / `sourceConfirmation` / `materialityReasoning` (null-safe; most pre-gate rows stay null). List `/api/signals` does not map these three. Still unmapped in the BFF: `relevance` / `materiality_pass`.
> ⚠️ UPDATED 2026-09-21 (#178) — list `GET /api/signals` now maps the same three fields with the same parsers as `:id`. Still unmapped in the BFF: `relevance` / `materiality_pass`.
> ⚠️ UPDATED 2026-09-20 (search-quality fix) — new `sort=relevance`: fetches a candidate set (existing filters apply, up to a 200-row window ordered by `event_date desc`), then in application code ranks by `rank_score = severity / (hours_since_eventDate + 2)^1.8` and slices the requested page — a big story from an hour ago can now outrank a bigger story from days ago, and vice versa if the gap is large enough. Formula in `apps/web/lib/signal-relevance-rank.ts`. Used today only by `CommandPalette.tsx`'s Signals search (`search=…&sort=relevance`); the Intelligence Feed page's default sort is untouched. **Doc-accuracy correction found this ship**: `docs/claude_project/05_API.md` §6 ("NEXT.JS API ROUTES") said `signals/route.ts → proxies GET /v1/signals` — that's wrong (fixed there this ship). This route reads Supabase directly, same as `signals/[id]/route.ts` right below it in that same list; it never calls the Fastify backend. The separate Fastify `GET /v1/signals` (documented in `docs/claude_project/05_API.md` §4.2 — this file doesn't have its own copy of that route) is a distinct API-tier surface for `api.bluebeaconresearch.com` programmatic customers and has (and had) no `search` param at all — command-palette-style text search only ever existed on this BFF route. `sort=relevance` was added to both routes for consistency (mirrored formula in `apps/backend/src/lib/relevance-rank.ts`), but only this BFF route can actually search by text.
- **Consumers**: Next.js Dashboard, MapLibre Map (OpenStreetMap tiles), Mobile Client, Command Palette (`sort=relevance`).

**Notes**: In degraded or rate-limited scenarios `/api/signals` may return the last-known payload with additional non-breaking fields: `fallback` (boolean), `fallbackReason` (string), and `fallbackLastUpdated` (ISO timestamp). The server also sets header `x-signals-feed-status: degraded` when serving cached/fallback data. On the default (no `window` param) path only, the payload also carries `resolvedWindow` and `justIn` (see the `window` param row above); `apps/web/hooks/useSignalFeed.ts` re-prepends `justIn` onto `liveSignals` for callers that just want one flat, no-duplicate list, and exposes both fields separately for callers (e.g. the dashboard's featured-card pick and its "still expanding" banner) that want the split.

#### `GET /api/signals/:id`

- **Description**: Fetches granular single signal details and raw news source references.
- **Auth**: Required.
- **Consumers**: Event Deep-Dive page (`/events/[id]`).
> ⚠️ UPDATED 2026-10-15 (signal clocks) — top-level `firstReportAt` (earliest valid linked `raw_events.event_date`, else the signal `event_date`), `firstReportKind` (`publisher` when that row's `source` is `rss` or `newsapi`, `gdelt_seen` when it is `gdelt`, else null), and `firstFetchedAt` (earliest `raw_events.created_at`). Each `pricesAtSignal[]` row adds `priceAtFlagged` and `priceAtFlaggedDate`. `priceAtSignal` uses `firstReportAt` when present. Existing fields stay.
> ⚠️ UPDATED 2026-09-25 — response gains two fields, both bundled into the same payload (no separate round-trip, consistent with `historicalComparisons`/`pricesAtSignal` already living here): `sources` is now ordered oldest-first (`event_date` ?? parsed `raw_data.seendate` ?? `created_at`) and each entry carries `domain` (`raw_data.domain`) — powers the renamed "timeline" tab. New `relatedEvents[]`: other `signals` sharing this row's `country` AND at least one `commodity_impacts[].asset`, `event_date` within a placeholder 7 days *of this event's own `event_date`* (not wall-clock now — an old event must still be able to show related events), excluding anything already folded into this signal's own `raw_event_ids`. Each entry carries a `reinforcing`/`conflicting`/`mixed` label from comparing `direction` per shared asset — no numeric relevance score. Both windows/thresholds are explicitly placeholders (see `apps/web/app/api/signals/[id]/route.ts` comments, `04_DATABASE.md`).
> ⚠️ UPDATED 2026-09-26 (market-impact magnitude/time-horizon) — response gains `marketImpactMagnitudes: Record<asset, {magnitude: {medianMovePct, sampleSize} | null, timeHorizonLabel: "within hours" | "within a day" | "multi-day" | null}>`, one entry per asset named in `commodityImpacts`/`currencyPairImpacts`. Computed from `signal_outcomes` (paginated with `.range()` in `OUTCOME_ROWS_PAGE_SIZE = 1000` batches — a single unranged `.select()` silently truncates at PostgREST's max-rows and undercounts every asset, since e.g. USOIL alone has 4,900+ outcome rows across its 4 checkpoints). `magnitude` is the median of `|actual_pct_change|` at the 24h checkpoint, gated at the same `MIN_SAMPLE_SIZE = 20` as `/v1/accuracy` (`apps/backend/src/routes/accuracy.routes.ts`) — null below the gate. `timeHorizonLabel` separately finds whichever of the 1h/4h/24h/48h checkpoints has the largest median move among checkpoints that individually clear the gate. Pure aggregation lives in `apps/web/lib/market-impact-assessment.ts` (`computeMarketImpactMagnitude`, `deriveTimeHorizonLabel`) so it's unit-testable without a DB call; only the fetch itself is server-only (route handler), not exposed as a client-callable lib function.

> ⚠️ UPDATED 2026-09-27 (Phase 2 of #227 — historical-pattern chart) — each `marketImpactMagnitudes[asset]` entry gains `checkpoints: {checkpointHours, medianMovePct, sampleSize}[]` — one point per 1h/4h/24h/48h checkpoint that individually clears `MIN_SAMPLE_SIZE`, omitted (not zeroed) otherwise. **No new query**: computed from the same in-memory `rows` array the route already pages in for the 24h `magnitude`/`timeHorizonLabel` fields above. New pure `computeMarketImpactCheckpoints(rows, asset, minSampleSize)` in `market-impact-assessment.ts` calls the existing `computeMarketImpactMagnitude()` once per checkpoint. Consumed by the new `MarketImpactChart.tsx` — see `06_COMPONENTS.md` §3.3b.

> ⚠️ UPDATED 2026-10-10 (`3dc96e6`) — each `marketImpactMagnitudes[asset]` entry gains `baselines: WindowMoveBaseline[]` (`{windowHours, medianMovePct, windowCount, eventRowsMatched, spanDays}`, one per 1h/4h/24h/48h window that clears `MARKET_IMPACT_MIN_SAMPLE_SIZE`, omitted otherwise). Computed by new `apps/web/lib/price-baseline-server.ts`'s `fetchMatchedBaselines(supabase, assets, outcomeRows)`, called once per route from the `signal_outcomes` rows the route already fetched (no duplicate `signal_outcomes` query). It reads `commodity_prices` per asset (`fetchAllRangedRows`, 90-day retention), builds hourly windows (`apps/web/lib/price-baseline.ts`'s `buildHourlyWindows`), and weighted-medians them against the asset's matching tracked-signal event-start hours (`computeMatchedWindowBaseline`) — the hourly-window build is cached 60 minutes per asset+window-length (not the final baseline, since the matching event rows differ per caller). `fetchSignalOutcomeRows` (`signal-outcomes-server.ts`) now also embeds `signals.event_date` via the `signal_outcomes.signal_id` FK (`asset, checkpoint_hours, actual_pct_change, signals(event_date)`) so this matching needs no second query.

> ⚠️ UPDATED 2026-10-10 (P-TA-5 — baseline fetch speed/paging, `1f0489f`) — `fetchMatchedBaselines` (`price-baseline-server.ts`) now caches the raw per-asset `commodity_prices` points (one paged read per asset total, not one per 1h/4h/24h/48h window) and dedupes concurrent requests for the same asset via an in-flight-promise map; still never caches an error result. Both routes now call `fetchMatchedBaselinesWithTimeout(supabase, assets, outcomeRows)`, which races the fetch against `BASELINE_FETCH_TIMEOUT_MS = 3000` (exported from `price-baseline-server.ts`) — on timeout, `baselines` is simply omitted/empty for that asset rather than holding up the response; the underlying fetch keeps running and still populates the cache. `fetchSignalOutcomeRows` (`signal-outcomes-server.ts`) now orders by `id` before `.range()` so pages can't repeat or skip rows.

> ⚠️ UPDATED 2026-10-14 (source hostname fallback, `e20a43f`) — each `sources[]` entry's `domain` is `raw_data.domain` when that field is set, otherwise `sourceHostname(raw_data.url)` (`apps/web/lib/source-host.ts`: parse with `URL`, lowercase, strip one leading `www.`, null on failure). News API and RSS rows do not store `raw_data.domain`; GDELT does. `sourceLabel` is still `raw_data.source`. The signal drawer reads this payload for its report count, unique-outlet count, and up to five headlines.

> ⚠️ UPDATED 2026-10-14 (faster outcome reads, `ff8d968`) — `fetchSignalOutcomeRows` still pages at 1000 rows ordered by `id`. A full first page is followed by one `{ count: "exact", head: true }` count with the same filters, then the remaining `.range()` pages run together. A successful result is cached in memory for `OUTCOME_ROWS_CACHE_TTL_MS` (5 minutes) under the sorted asset list; concurrent callers share one in-flight promise. A failed page is not cached. Both this route and `GET /api/market-impact` call `prefetchAssetPricePoints` (starts `getAssetPricePoints` per asset, does not await, never throws) before awaiting outcome rows, then `fetchMatchedBaselinesWithTimeout` unchanged. Response shape and `BASELINE_FETCH_TIMEOUT_MS` are unchanged.

> ⚠️ UPDATED 2026-11-09 — response gains `ownOutcomes: Record<asset, { checkpointHours, actualPctChange }>`, this signal's own stored outcome per affected asset (prefers the 24h checkpoint, else the longest available). Derived from the same `signal_outcomes` page already fetched for `marketImpactMagnitudes` after the select gained `signal_id` — no second query. Empty object when no row exists yet. Consumed by `MarketImpactAssessment` on `/events/[id]`.

#### `GET /api/market-impact` (new, 2026-09-27 — #227 calendar integration)

- **Description**: Asset-level counterpart to `GET /api/signals/:id`'s per-signal `marketImpactMagnitudes` block, for surfaces that want "how has [asset] historically moved" without a specific signal in hand — first consumer is the Economic Calendar (`/calendar`). Query param `assets` (comma-separated, e.g. `?assets=USOIL,UKOIL,WHEAT,CORN`) → `{ magnitudes: Record<asset, { magnitude, timeHorizonLabel, checkpoints, baselines }> }`, same shape as the per-signal block (`baselines` added 2026-10-10, `3dc96e6` — see above). **No new query logic**: the `signal_outcomes` `.range()` paging loop was extracted out of `signals/[id]/route.ts` into a shared `fetchSignalOutcomeRows()` in new `apps/web/lib/signal-outcomes-server.ts`; both routes call it, then the same `computeMarketImpactMagnitude`/`deriveTimeHorizonLabel`/`computeMarketImpactCheckpoints`/`fetchMatchedBaselines` from `market-impact-assessment.ts` / `price-baseline-server.ts`.
- **Auth**: Same policy as `signals/:id` — required in production, open in dev.
- **Consumers**: `/calendar` (`CalendarPage`) — see `06_COMPONENTS.md` §3.10.

#### `GET /api/signals/:id/chat` and `POST /api/signals/:id/chat` (#111, `9f2aada` web / `dcdc877` Fastify)

- **Description**: Per-signal follow-up chat, grounded **only** in that signal's own data. Next.js BFF at `apps/web/app/api/signals/[id]/chat/route.ts` resolves the caller's Supabase session and forwards `Authorization: Bearer` to Fastify `GET|POST /v1/signals/:id/chat`. The panel never talks to Fastify from the browser.
- **Auth**: Required. Fastify gates GET+POST with `CHAT_ALLOWED_EMAILS` (`403 chat_early_access_only`, fail closed if unset). POST then: existing `403 premium_required` if `planTier === "free"` (currently a no-op — signups hardcode `pro`); `429 rate_limited` after 30 user messages / 24h (fails closed on count error); `429 rate_limited_burst` after 5 / 5 min; `503 ai_temporarily_unavailable` with a distinct `message` when the chat daily budget is spent, or without it when the model is down.
- **POST body**: `{ "message": string }` → `{ "reply": string }` (assistant text may include a `---SOURCES---` block of handed URLs). **GET** (paging added AUDIT_276/W5-PAGE-BACKEND): query params `limit` (default 50, max 100) and `before` (cursor — an earlier page's oldest `created_at`, for "Load older messages" in `SignalChatPanel`); no params returns the most recent `limit` messages. Returns `{ "data": [{ id, role, content, created_at }], "hasMore": boolean, "nextBefore": string | null }`, oldest first within the page.
- **Consumers**: `SignalChatPanel` on `/events/[id]`.
- **Availability gate (2026-12-12, TASK NODATA-CONF-F1 Part 3):** both the Next.js route handlers and the event page now check `isSignalChatAvailable()` (exported from the route file, `Boolean(process.env.API_URL)`) before anything else. When `API_URL` is unset — the Vercel project has `NEXT_PUBLIC_API_URL` but not `API_URL`, confirmed live 2026-12-12 — GET/POST both return `404 { "available": false }` with no error-level log (was a logged `500 config_error`). More importantly, the event page (`EventDetailRest.tsx`, a server component) now calls the same `isSignalChatAvailable()` and passes `chatAvailable` down through `EventDetailClient` to gate whether `<SignalChatPanel>` renders at all — the panel is absent, not rendered-then-failing, when the chat feature isn't configured. No env var was added, renamed, or read (`NEXT_PUBLIC_API_URL` is deliberately not read here).
- **Why**: explain this briefing, not give buy/sell or personalized-position advice. Grounded generation of the URL-identified signal — not RAG (D21 / ADR 017). Same #103 buy/sell rule as `generateAnalysis()`, plus personalized-advice refusal. See `18_AI_ENGINE.md` §3b / `ClaudeService.chatAboutSignal()`.

#### `POST /v1/search/assist` (Cmd+K fallback)

- **Description**: One-sentence suggestion from retrieved BBR page copy when the existing Command Palette search has few hits. Fastify `apps/backend/src/routes/search.routes.ts`; Next.js BFF `apps/web/app/api/search/assist/route.ts` forwards the caller's Bearer token (same pattern as signal chat).
- **Auth**: Required (`requireUser`). Not gated by `CHAT_ALLOWED_EMAILS` (palette is for every signed-in user). Chat daily Anthropic budget still applies.
- **POST body**: `{ "query": string }` (2–200 chars).
- **200**: `{ "status": "ok", "answer", "title", "url", "similarity" }` or `{ "status": "no_confident_answer" }` when similarity is below threshold, the index is empty, or Haiku returns `NO_ANSWER`.
- **503**: `{ "error": "ai_temporarily_unavailable" }` when the chat daily budget is spent (same message as #111) or Haiku throws.
- **Consumers**: `CommandPalette` "Suggested" group only — never blended into Pages/Signals.
- **See**: `18_AI_ENGINE.md` §3c.

#### `GET /api/signals/attribution` (chart attribution — Phase 1 added 2026-09-26; result count + floor revised 2026-09-27; Phase 2 backfill fallback added 2026-09-28; result count, matching rule, dedup, and no-record response revised 2026-11-30)

- **Description**: given one chart point, returns up to 2 dated signals from the 7-day window before it. Next.js route (`apps/web/app/api/signals/attribution/route.ts`, testable body exported as `handleAttribution`). DB-first lookup is unchanged (no LLM call on that path). When the DB-first lookup returns zero results, this route calls Fastify `GET /v1/signals/attribution-backfill` (see below) — unless the no-record-before-first-signal case below short-circuits first.
- **Auth**: Same pattern as `/api/signals` — required in production, allowed unauthenticated in local/dev.
- **Query Params** (all required):
  - `asset` (`string`): ticker, e.g. `USOIL`. Validated `^[A-Z0-9]+$`.
  - `timestamp` (`string`, ISO 8601): the chart point's own timestamp.
  - `direction` (`"up"` | `"down"` | `"volatile"`): still validated for input-contract compatibility (frontend still sends it), but no longer used in scoring since the weighted score was removed 2026-11-30.
- **No-record-before-first-signal (new 2026-11-30)**: before querying candidates, reads the earliest stored signal's `event_date` (`order("event_date", { ascending: true }).limit(1)`), wrapped in `withTimeoutOrFallback` (2s) falling back to the measured constant `FIRST_SIGNAL_RECORD_ISO = "2026-08-10T10:20:50Z"` (BBR's first-ever stored signal, measured live 2026-11-24). If the clicked `timestamp` is earlier than that value, returns `{ results: [], noRecordBefore: <iso> }` immediately — the candidate query and the Phase 2 backfill are never called.
- **Query shape (revised 2026-11-30)**: `signals` where `event_date <= timestamp AND event_date >= timestamp - 7d`, and where `commodity_impacts`/`currency_pair_impacts` contains `asset`. The old `event_category IS NOT NULL` same-region/categorized-signal widening is **removed** — a signal must carry the clicked asset directly to qualify.
- **Ranking (revised 2026-11-30, replaces the old weighted score)**: sort by proximity in time to the clicked timestamp (closest first); ties break to higher severity first. The old asset(3)/direction(2)/recency(2)/severity(1) weighted score and the old same-region qualifying floor are both gone — matching is asset-only (see above).
- **Near-duplicate collapse (new 2026-11-30)**: before the 2-result cap, two candidates are duplicates when their titles are equal after lower-casing, stripping punctuation, and comparing the first 50 characters; the one closer in time to the clicked timestamp is kept (candidates are already sorted closest-first, so this is "first occurrence wins").
- **Response `200 OK`**: `{ "results": [{ "id", "title", "eventDate", "hoursBefore", "severity", "backfilled"? }], "noRecordBefore"?: string }` — top 2 (was 10) on the DB-first path, empty array if nothing clears the asset filter and the Phase 2 fallback also finds nothing. `noRecordBefore` (new 2026-11-30) is present only on the no-record-before-first-signal case above; it is never present alongside a non-empty `results`. No score is returned to the client (ranking-internal only). `backfilled: true` is present only on a Phase 2 result.
- **Consumers**: `WatchlistSymbolPage`'s chart attribution panel, extracted 2026-11-30 into `apps/web/components/charts/ChartAttributionPanel.tsx` — see `06_COMPONENTS.md`.
- **Rendering contract (revised 2026-11-30)**: heading "BBR signals near this date" (was "Why did this move happen?" — removed everywhere in `apps/web`). A header line above the list — "BBR signals reported for this asset in the 7 days before this date, closest first. Not a claim that any of them moved the price." — then each result (max 2, the panel itself also caps defensively) → title + "N hours/days before this move · Severity N" + link to `/events/[id]`, with the fixed line "Time-window observation only — not a claim that this event caused the move." beneath the list. Empty `results` with no `noRecordBefore` → unchanged "No clearly related event found in BBR's tracked history for this window." `noRecordBefore` present → "BBR has no signal record before {date}." (date-only, via `formatPublishDate` from `lib/event-sources.ts`). `data-testid="chart-attribution-result"` on a DB-first row, `data-testid="chart-attribution-backfilled"` on a Phase 2 row.
- **Phase 2 fallback (added 2026-09-28; unchanged 2026-11-30 except it is skipped on the no-record-before-first-signal case)**: only runs when DB-first returns zero results and the clicked timestamp is not before the first-ever signal, and only for a signed-in user. Rate-limited per user via the existing `rateLimitOrPass` helper (5 requests / 3600s, key `signals-attribution-backfill:<userId>`) — on a rate-limit hit or any upstream failure, silently falls back to the same empty-DB-first response, never a 429/500 to the browser. Forwards the caller's Supabase session as `Authorization: Bearer` to Fastify `GET /v1/signals/attribution-backfill?asset=&timestamp=` (`process.env.API_URL`), same proxy pattern as `/api/signals/:id/chat`.

#### `GET /v1/signals/attribution-backfill` (Fastify, #207/#228 Phase 2 — 2026-09-28)

- **Description**: Given `{ asset, timestamp }`, queries GDELT's own historical DOC 2.0 archive (`STARTDATETIME`/`ENDDATETIME`, the same 7-day lookback as the DB-first path) scoped to the asset's plain-English display name (from `commodities.ts`'s `COMMODITIES` list) OR'd with its raw ticker, since GDELT indexes article text, not tickers. Classifies the top 3–5 candidates by proximity to the clicked timestamp with the existing `ClaudeService.classifyEvent()` (same prompt/model the live collectors use — no new prompt written), discards anything the classifier doesn't tag with the requested asset in `commodityImpacts`/`currencyPairImpacts`, and writes each survivor through the normal `raw_events` → materiality gate → `signals` path (`insertOrMergeSignal`, `freshness: "cached"`, `isBackfilled: true`). Implementation: `apps/backend/src/services/chart-attribution-backfill.service.ts`, registered at `apps/backend/src/routes/signal-attribution-backfill.routes.ts`.
- **Auth**: Standard `requireUser` (global preHandler) — same as every other `/v1/signals/*` route. Only ever called server-to-server from the Next.js route above, never directly from the browser.
- **Query Params**: `asset` (`^[A-Z0-9]+$`), `timestamp` (ISO 8601) — both required, `400` if missing/invalid.
- **Response `200 OK`**: `{ "results": [{ "id", "title", "eventDate", "hoursBefore", "severity", "backfilled": true }] }`, sorted by severity descending to match the frontend's "shown by severity" copy. Empty array on no GDELT hits, no classifier-confirmed-relevant hits, or any upstream error (never a 4xx/5xx to the caller on a GDELT/Anthropic failure — logged via `recordServiceHealth` instead).
- **Cost/write path notes**: `raw_events.source = 'chart-attribution-backfill'` (new CHECK constraint value) and `signals.is_backfilled boolean default false` (new column) — see `04_DATABASE.md` and migration `20260928120000_signals_is_backfilled_and_attribution_backfill_source.sql`. `classifyEvent()` draws from the **ingestion** Anthropic budget bucket, not `chat` — it's hardcoded that way inside `claude.service.ts` regardless of caller, so a burst of chart-attribution clicks competes with the cron collectors' daily ingestion cap, not the per-user chat cap. A backfilled "new" signal deliberately does NOT call `dispatchAlertsForSignal` — see ADR 030 / D34 in `10_DECISIONS.md`.
- **GDELT archive limit**: DOC 2.0 only searches its own rolling ~3-month archive. BBR's `signals` table currently spans 2026-08-09 → 2026-09-25, comfortably inside that window today — noted as a known future limit, not solved by this change.
- **Not verified live this ship**: the DB migration adding `is_backfilled`/the new source CHECK value was written but **not yet applied** — Claude Code's own production-deploy safety gate denied the `apply_migration` MCP call in this session (same gate that blocked `user_sessions`, see `16_MIGRATION_CHECKLIST.md`). Until a human applies it, any real GDELT hit's `raw_events`/`signals` insert will fail (constraint violation / unknown column) and this endpoint will silently return `results: []` — behaviorally identical to "nothing found," not a visible error, but the actual backfill won't produce results until the migration lands. Type-checked and unit-tested clean (`pnpm type-check` + `pnpm test`, both apps); GDELT query construction was not exercised against the live API in this session — outbound network calls were also blocked by the same sandbox gate.

---

#### `GET /api/signals/driver-breakdown` (Next.js route, doc 278 Part A, 2026-10-01)

- **Description**: Powers the watchlist symbol page's stacked-area "Signal Drivers" chart. Given `{ symbol, from, to }` (ISO timestamps), pages `signals` with `.range()` (1,000-row PostgREST cap — USOIL alone exceeds it in wide windows) filtered on `commodity_impacts`/`currency_pair_impacts` containing the asset (same `.filter(col, "cs", '[{"asset":"X"}]')` pattern as `/api/signals/attribution`; `.contains()` was tried first and silently returned zero rows — do not reuse it here), then groups in-process by UTC day (`event_date ?? created_at`, sliced to `YYYY-MM-DD`) and `event_category`.
- **Symbol check**: `symbol` must match `^[A-Z0-9_]+$` (2026-10-15; was `^[A-Z0-9]+$`, which rejected `VEG_OILS`, `TTF_GAS`, and `HEATING_OIL` before the allowlist). It must also be in `COMMODITIES`, `NEWS_ONLY_COMMODITIES`, or `FOREX_PAIRS`. Anything else is `400` (`symbol is required` or `unknown symbol`).
- **Symbol routing**: commodity symbols (in `COMMODITIES` or `NEWS_ONLY_COMMODITIES`) match `commodity_impacts` only. News-only symbols were added 2026-10-15; they are not forex and do not read `currency_pair_impacts`. Forex symbols (in `FOREX_PAIRS`) query **both** `currency_pair_impacts` and `commodity_impacts` and merge/de-dupe the two row-sets by signal `id` (`apps/web/lib/driver-breakdown.ts`'s `mergeSignalRows`) — fixed 2026-10-01: a forex pair can be tagged in both columns (verified live, EURUSD: 248 rows in `commodity_impacts` vs 39 in `currency_pair_impacts`, union 287, zero overlap today), so the original single-column (`currency_pair_impacts`-only) query undercounted every forex symbol. `400` on an unknown symbol.
- **Response `200 OK`**: `{ "rows": [{ "date", "category", "count" }], "total": number }`. `category` is one of the 9 real `EventCategory` values or the literal `"uncategorized"` for `event_category IS NULL`. Empty `rows`/`total: 0` for a zero-signal instrument (confirmed live for COPPER, XAGUSD) — not an error.
- **Failure response (2026-10-01, extended 2026-10-02)**: a rate-limit or DB error now returns `{ "rows": [], "error": "rate_limited" | "db_error" }`; the no-Supabase-client and unauthenticated-in-production early returns, which previously gave a bare `{ rows: [] }` with no error flag (indistinguishable from a genuine zero-signal instrument), now also carry `error: "unavailable"` and `error: "unauthenticated"` respectively. All four are still `200 OK`, so existing callers that only read `rows` don't break. `DriverBreakdownChart.tsx`'s `useQuery` throws when `error` is present (react-query `retry: 2`) and renders a distinct failure state — "Sign in to see driver data." for `unauthenticated`, "Couldn't load driver data. Try again." (with a "Retry" button calling `refetch()`) for the other three — instead of caching the response as a success; the honest empty-state copy is reserved for a real `total: 0`.
- **`event_category` data quality note** (found while building this): ~98% of USOIL's 1,276-signal window has `event_category IS NULL` even for signals created well after the 2026-09-13 materiality-gate migration (`20260913160000_signals_materiality_gate.sql`) that added the column — it is not purely a pre-migration artifact, some post-gate classifications still don't set it. The frontend treats this as an honest "Uncategorized" bucket, not dropped or silently merged into `other_market_relevant`.
- **Frontend bucket cap**: `DriverBreakdownChart.tsx` renders at most the top-7 real categories (by count in the window) with their own color, folds any remaining real categories into a single "Other" series, and always gives "Uncategorized" its own entry when present — total ≤ 8 categorical colors + 1 gray, per the dataviz skill's fixed-8-hue categorical limit. See the component's own comments for the exact rule.
- **Rate limit**: `rateLimitOrPass('signals-driver-breakdown:<ip>')`, same pattern as the other `/api/signals/*` routes — soft-fails to `{ rows: [], error: "rate_limited" }` rather than a 429.
- **Auth**: same as `/api/signals/attribution` — unauthenticated allowed outside production.
- **Not a new Fastify/backend route** — implemented entirely in `apps/web` (queries Supabase directly), matching `/api/signals/attribution`'s existing pattern; no `apps/backend` change was needed.

#### `GET /api/signals/pulse` (Next.js route, 2026-10-15, all-assets mode added 2026-10-17)

- **Description**: Powers the five pulse tiles under the watchlist symbol header, and (new) the same five tiles at the top of the dashboard home. Query: `symbol`, now optional. With `symbol`, pages `signals` with `.range()` where `created_at >= now − 48h` and the impact column contains `[{"asset": symbol}]` (`JSON.stringify`, `.filter(column, "cs", …)`). **With no `symbol` param at all** (not merely an empty one — an empty value is still `400`), the route is "all-assets mode": it fetches every `signals` row in the 48h window with no impact-column filter.
- **Symbol check**: `^[A-Z0-9_]+$`, then `COMMODITIES`, `NEWS_ONLY_COMMODITIES`, or `FOREX_PAIRS`. Otherwise `400` (`symbol is required` or `unknown symbol`). Skipped entirely in all-assets mode.
- **Symbol routing**: commodity and news-only symbols read `commodity_impacts` only. Forex reads `currency_pair_impacts` and `commodity_impacts` and de-dupes by `id`. All-assets mode reads every row directly (`fetchAllRows`, no `.filter()`).
- **Response `200 OK`**: `{ last24h, prior24h, changePct, peakHourUtc, peakHourCount, up, down, other }`. `changePct` is null when `prior24h` is 0. `peakHourUtc` is 0–23, or null when `last24h` is 0. A tie keeps the earlier hour. In all-assets mode, `up`/`down`/`other` count one vote per distinct asset per signal (same asset on both impact columns counts once) — `computePulse(rows, null, now)` in `apps/web/lib/pulse.ts`; DESIGN CHOICE, not measured, since there's no single asset to pick a direction from.
- **Failure response**: `{ error: "rate_limited" | "db_error" | "unavailable" | "unauthenticated" }` still `200`, with no counts, so the tiles do not show zeros for a failed read.
- **Rate limit**: `rateLimitOrPass('signals-pulse:<ip>')`.
- **Not a Fastify route.** `apps/web` only.


#### `GET /api/cot` (Next.js route, 2026-10-17)

- **Description**: Last 52 weeks of CFTC managed-money positions for one symbol, from `public.cot_positions`. Query: `symbol`. Reads `select *` for `symbol`, ordered by `report_date` descending, limit 52, and returns the rows oldest first. Uses `getRouteSupabaseClients` (the service client when the key is set, as in the pulse route). Public weekly data, so there is no session check.
- **Symbol check**: same as the pulse route (`^[A-Z0-9_]+$`, then `COMMODITIES`, `NEWS_ONLY_COMMODITIES`, or `FOREX_PAIRS`). Otherwise `400`.
- **Response `200 OK`**: `{ available: true, symbol, rows: [{ reportDate, long, short, net, spread }] }`. `net` is `mm_long − mm_short`; `spread` is `mm_spread` or null. Zero rows is still `available: true` and the panel shows nothing.
- **Table missing or no `report_date` column** (`42P01`, `PGRST205`, `42703`): `{ available: false }` with `200`.
- **Other database error**: `500 { error: "db_error" }`, `Cache-Control: no-store`.
- **Cache-Control**: `public, s-maxage=3600, stale-while-revalidate=86400` on rows (data changes weekly). `{ available: false }` uses `public, s-maxage=300` so a table created later appears soon. Rate-limited, unavailable-client and error responses use `no-store`.
- **Rate limit**: `rateLimitOrPass('cot:<ip>')`; over the limit returns `{ available: false, error: "rate_limited" }` with `200`.
- **Not a Fastify route.** `apps/web` only. Table `public.cot_positions` is filled by the weekly collector; its migration was written, not applied, as of 2026-10-17.
---

#### `GET /api/calendar/values` (Next.js route, 2026-10-27)

- **Description**: Latest two periods (by `period` descending) for each of two fixed series — `WCESTUS1` (U.S. commercial crude oil stocks ex-SPR) and `NW2_EPG0_SWO_R48_BCF` (U.S. Lower 48 working gas in storage) — from `public.economic_event_values` (`series_id, period, value, unit, source_url, released_at, fetched_at`). Mirrors `/api/cot`'s auth/caching pattern: `getRouteSupabaseClients({ verify: "claims" })`, no session required. Powers the Economic Calendar page's "Latest official figures" panel (`apps/web/lib/calendar-values.ts` does the unit conversion/formatting client-side; the route returns raw rows).
- **Response `200 OK`**: `{ values: [...rows] }`, raw rows as stored, newest period first within each series.
- **Table missing or column mismatch** (`42P01`, `PGRST205`, `42703`), any other DB error, no rows, or rate-limited: `{ values: [] }` with `200` — the table is created by a separate backend change and does not exist yet as of 2026-10-27, so this route must degrade cleanly ahead of it. The cause is logged server-side only, never in the response.
- **Cache-Control**: `public, s-maxage=3600, stale-while-revalidate=86400` when `values` is non-empty; `public, s-maxage=300` when empty, so a table created later shows up soon.
- **Rate limit**: `rateLimitOrPass('calendar-values:<ip>')`.
- **Not a Fastify route.** `apps/web` only.
- Any change to `apps/web/data/economic-calendar.json` must be copied to `apps/backend/src/data/economic-calendar.json`; the parity test enforces it.
---

#### `GET /api/calendar/feed` (Next.js route, new 2026-11-04)

- **Description**: RFC 5545 `.ics` feed of the same 39 `economic-calendar.json` events the Week Ahead page shows, for subscribing in Google/Apple/Outlook rather than a one-time download. Built by pure `apps/web/lib/calendar-feed.ts` (`buildCalendarFeed`) — deterministic output, CRLF line endings, line folding at 75 octets (UTF-8-safe), `\`/`;`/`,`/newline escaping, sorted by date/time(null last)/id. `forecast`/`previous`/`actual` are never included (they're null anyway — see `economic-calendar.json`'s own `forecastPreviousActualNote`). `DTSTAMP` is fixed to `${_meta.sourcedAt}T00:00:00Z`, not `Date.now()`, so the body does not change between fetches.
- **Response `200 OK`**: `text/calendar; charset=utf-8` body, `Content-Disposition: inline; filename="blue-beacon-week-ahead.ics"`.
- **Auth**: None — no session, no database call, no cookie read, no IP logging. `export const dynamic = "force-static"`; not rate-limited (static content, no per-request cost).
- **Cache-Control**: `public, max-age=3600, s-maxage=3600`.
- **Not a Fastify route.** `apps/web` only. `apps/web/proxy.ts`'s `PROTECTED` list was checked (not changed) and already excludes it, same as the rest of `/api/*`.
- Ends where the JSON ends: EIA/USDA entries run to 2026-12-16, FOMC/ECB/BOJ/BLS entries to 2027-01-13 — the feed has nothing to show past those dates until `economic-calendar.json` is refreshed.
---

### 2.2 Alert Rules & Dispatch Endpoints

#### `GET /api/alerts`

- **Description**: Fetches user-configured alert rules.
- **Auth**: Required.

#### `POST /api/alerts`

- **Description**: Creates a new user alert rule.
- **Request Body**:
  ```json
  {
    "name": "Crude Oil Severe Alerts",
    "commodities": ["USOIL", "UKOIL"],
    "regions": ["Middle East"],
    "min_severity": 8,
    "channels": ["telegram", "push"]
  }
  ```

#### `DELETE /api/alerts/:id`

- **Description**: Deletes an alert rule by ID.

> ⚠️ UPDATED 2026-09-09 (#87 phase 3, `a102e68`) — `alert_rules` gained a
> `forex_pairs text[]` column (mirrors `commodities`). The alert dispatcher
> (`apps/backend/src/workers/alert-dispatcher.ts`) matches a rule when its
> `forex_pairs` overlap a signal's `currency_pair_impacts`, **OR'd** with the
> commodity match (a rule with neither list set is not instrument-filtered). The
> daily digest (`digest-sender.ts`) folds `user_preferences.forex_pairs` into the
> same single containment `OR` against `currency_pair_impacts`. The Next.js web
> route `GET /api/alert-rules` and `GET /api/alerts/recent` (the latter now joins
> `currency_pair_impacts`) both return the new field. Alert-rule creation is a
> direct RLS-scoped Supabase insert from `/alerts` and each event page — the
> create-rule modal there carries a 6-pair forex multi-select. No
> `equity_tickers` — equity stays gated (ADR 013 / D17).

> ⚠️ UPDATED 2026-10-02 (PERS-Pn) — `alerts_sent` gains a nullable `match_reason jsonb`
> column (migration written, **not yet applied to the live DB** — see
> `16_MIGRATION_CHECKLIST.md`). `GET /api/alerts/recent`'s existing
> `select("*", ...)` on `alerts_sent` already carries it through with no route code
> change — only a clarifying comment was added. `dispatchAlertsForSignal()` writes
> `{ tier: 1|2|3, matched: { watchlist?, commodity?, region?, forex?: string[] } }`
> per matched rule (tier 1 = signal asset on `user_preferences.watchlist_symbols`,
> tier 2 = commodity/forex AND region both matched, tier 3 = only one matched;
> display/ordering only, never affects whether an alert was sent). The same reason
> is rendered as one plain line in `buildAlertBody()`'s chat delivery and on the
> `/alerts` page card. **Deployment-order note:** the backend's `alerts_sent` insert
> does not check for an error, so deploying this code before the migration is
> applied would silently stop every `alerts_sent` row from being written (not just
> `match_reason`) — see `16_MIGRATION_CHECKLIST.md`.

#### `GET /api/alerts/rule-stats` (Next.js, `apps/web/app/api/alerts/rule-stats/route.ts`, new 2026-09-25, `f019cb9`)

- **Description**: Per-rule 14-day match-trend aggregation for the `/alerts` page's new trend chart under each rule's name. RLS-scoped `supabaseAuth` client, same as `/api/alert-rules`/`/api/alerts/recent`. Runs two column-only `alerts_sent` queries (`rule_id, signal_id, created_at` for the last 14 days; `rule_id, signal_id` all-time) rather than pulling full match/signal records just to count them, deduping by `signal_id` per rule/day server-side (one signal can produce multiple `alerts_sent` rows, one per delivery channel — matches how `matchesByRule` on the page itself already defines "a match"). Returns `{ stats: [{ ruleId, totalMatches, dailyCounts: [{date: "YYYY-MM-DD", count}] }] }` for every rule with at least one all-time match; the frontend gates a "not enough history yet" empty state when `totalMatches < 3` or the rule is `< 7` days old (`components/alerts/AlertRuleTrendChart.tsx`). No new table/column.

---

### 2.3 Backtesting Endpoint (corrected 2026-12-12, TASK NODATA-CONF-F1 Part 1 — this section previously described a route/response shape that was never actually built)

#### `POST /api/backtesting` (`apps/web`) and `POST /` (`apps/backend/src/routes/backtesting.ts`, mounted under `/v1/backtesting`)

- **Description**: No real backtest engine exists (backlog #171). Both routes validate the request body (`eventType`, `region`, `commodity`, `horizon`, optional `from`/`to`) and always return `{ "results": [], "available": false }` — never invented numbers. Before 2026-12-12 both routes returned a `mockResult()`-generated object (`Math.sin`-based fake points/stats, `isDemo: true`); that generator is deleted, not just hidden.
- **Auth**: web route: none, rate-limited only (`rateLimitOrPass`). backend route: none at the route level (see `apps/backend/src/routes/backtesting.ts`).
- **Request body** (both routes, identical zod schema):
  ```json
  { "eventType": "Coup", "region": "africa", "commodity": "XAUUSD", "horizon": "24hr", "from": "2015-01-01", "to": "2026-12-12" }
  ```
- **Response `200 OK`** (both routes):
  ```json
  { "results": [], "available": false }
  ```

---

### 2.4 Commodities & Prices Endpoints

#### `GET /api/prices`

- **Description**: Returns latest cached 24h prices for the symbols the price-syncer worker writes into `commodity_prices` — 8 commodities (`USOIL`, `UKOIL`, `XAUUSD`, `NGAS`, `WHEAT`, `COPPER`, `XAGUSD`, `CORN`) **and, since #87 phase 1, 6 forex pairs** (`EURUSD`, `GBPUSD`, `USDJPY`, `USDCHF`, `USDRUB`, `USDCNY`). Tier 1 (the `commodity_prices` query) returns every symbol present; the Tier-2 Redis fallback allow-list was widened to include the forex pairs in #87 phase 2 (`55df380`, 2026-09-09). Tier 1's reads go through `getRouteSupabaseClients()` as of ADR 042/D46 (2026-10-11) — previously a hand-built cookie client pointed at the raw project URL, which silently never matched a session (see `GET /api/prices/history` below for the same bug).
- **Auth**: None (Public/Cached) — this route is deliberately open to anonymous callers; the client change above is a plumbing fix, not a new auth gate.

#### `GET /api/prices/history` (`apps/web/app/api/prices/history/route.ts`)

- **Description**: Returns `{ points: [{ price, fetchedAt }] }` for one `symbol` from `commodity_prices` — either the last 12 snapshots (no `days` param) or a paged date-range window up to `days` (drill-down 1M/3M windows; max 90). Optional `points` (integer, clamped 2..60) is honoured only together with `days`: after the paged read, `bucketLastPrice` splits `[cutoff, now]` into that many equal buckets and returns the last row in each non-empty bucket (`rows.length <= points` is returned unchanged). The watchlist sparkline calls `days=7&points=14` (a UI choice, not a researched window). Powers the "recent price trend" sparkline and the default drill-down chart range.
- **Auth** (ADR 042/D46, 2026-10-11): resolved via `getRouteSupabaseClients()` — `user` comes from the auth-proxy-routed client, never from a cookie client built off the raw project URL (those cookie names don't match what login actually sets). In production, no user → `401 { points: [], error: { code: "unauthenticated" } }`. Reads use the service-role client when configured.
- **Errors**: `429 { error: { code: "rate_limited" } }` on rate limit; `502 { error: { code: "db_error" } }` on an actual Supabase read failure (never a silent `200 { points: [] }` — that shape is reserved for "no history found", not "the read failed"); `503 { error: { code: "unavailable" } }` if Supabase env isn't configured at all.
- **Testability**: exported as `handleHistoryGet(req, deps)` with an injectable `{ rateLimitOrPass, getRouteSupabaseClients }` — same dependency-injection pattern as `lib/events-post-handler.ts` — so `route.test.ts` can supply fakes without a mocking framework.

#### `GET /v1/accuracy` (#121, 2026-09-11)

- **Description**: Public, no-auth aggregation of `signal_outcomes`. As of 2026-11-07 (`1010e80`) the response includes `checkpoints` for 1, 4, 24, and 48 hours, each with scored count, a hit rate that is null below 20, and separate `up` and `down` counts and hit rates. `overall` and `by_asset` stay the 48-hour rollup (`by_asset_checkpoint_hours` says so). `volatile_neutral_summary` stays off the hit rate. A top-level `date_range` spans every horizon. As of 2026-11-08 (`f12c123`) the response also includes top-level `flat_threshold_pct` (0.5), the same constant `outcome-tracker.ts` uses: an absolute price move under that value is flat and is not a correct up or down call. As of 2026-11-09 each checkpoint (and `overall`) also returns `flat_share` (share of scored up/down calls whose actual move was flat under the 0.5% threshold) and `market_rose_share` (share of every row at that horizon whose actual move was up, including volatile/neutral — the plain baseline). The public `/accuracy` page no longer prints a hit-rate headline; it shows scored counts, flat share, up/down right/wrong counts, and the baseline. No Cache-Control header. Never live-recomputes against `commodity_prices` (90-day retention would erase history). Endpoint contract: `docs/claude_project/05_API.md` §"Accuracy — GET /v1/accuracy". Read-only audit script: `apps/backend/scripts/accuracy-audit.ts` (aggregates only; writes markdown under `apps/backend/scripts/out/`, gitignored; not run against production unless told).
- **Auth**: None.

---

### 2.5 API Keys & Developer Webhooks

#### `GET /api/api-keys` & `POST /api/api-keys`

- **Description**: Generates new enterprise `x-api-key` strings (`bb_live_...`).

#### `GET /api/webhooks` & `POST /api/webhooks`

- **Description**: Subscribes target HTTP endpoint to real-time signal dispatches.

#### `POST /api/discord/test` (Next.js, `apps/web/app/api/discord/test/route.ts`, 2026-09-12)

- **Description**: Authenticated one-off ping of a Discord incoming-webhook URL. Body `{ webhookUrl }`. Returns `{ ok: true }` or `{ ok: false, error }`. Rejects non-Discord hosts. Settings Test button uses this instead of posting from the browser. Alert *delivery* itself is `alert-dispatcher.ts` (`channel === "discord"`), not this route.

#### `POST /api/feedback` (Next.js, `apps/web/app/api/feedback/route.ts`, #155)

- **Description**: Authenticated Help-page feedback/bug report. Body `{ message, email?, pageContext? }`. Inserts into `feedback_submissions` with the caller's `user_id` (RLS own-row). Returns `{ ok: true }`. 401 if signed out. Not live chat. Not Resend.

#### `POST /api/auth/register-session` (Next.js, `apps/web/app/api/auth/register-session/route.ts`, fresh task, no ticket number, 2026-09-27)

- **Description**: Session-cap bookkeeping, called right after a successful password login (the equivalent logic for Google OAuth lives server-side in `auth/callback/route.ts`'s own `recordSessionBookkeeping`, deferred via `next/server`'s `after()` so it runs once the redirect has already gone out — 2026-11-09). Decodes the `session_id` claim from the caller's JWT, derives a `device_label` from `User-Agent`, deletes any of that user's `user_sessions` rows older than 30 days, evicts the single oldest row if the user is already at `MAX_SESSIONS_PER_USER` (2), then inserts the new row. 401 if signed out; otherwise always `{ ok: true|false }` — never blocks login on failure. Eviction is row-only (see Table 18e, `04_DATABASE.md`) — it cannot force-revoke the evicted session's already-issued JWT. **`user_sessions` migration not yet applied to the live DB** — this route's writes currently fail silently until it is (see `16_MIGRATION_CHECKLIST.md`).
- `GET /auth/callback` (Next.js, `apps/web/app/auth/callback/route.ts`, 2026-11-09): exchanges the OAuth code, reads onboarding status, and redirects — `signup_completed` tracking and the session bookkeeping above are deferred the same way via `after()` instead of running inline before the redirect. A missing `code` or a failed `exchangeCodeForSession` both now redirect to `/login?error=signin_failed` (previously put the raw GoTrue error message in the URL); `login/page.tsx` maps that code to "Sign-in did not complete. Please try again." A provider-sent `error`/`error_description` (e.g. the user cancelled Google's consent screen) is unchanged.

### 2.6 Public Lead Intake (newsletter + walkthrough/professional-access) (Next.js, `apps/web`, fresh task, no ticket number, 2026-11-03)

All four routes are public, no-auth, and never log or store an IP address. Validation lives in `lib/lead-validation.ts` (honeypot `website` field + a hidden render-timestamp `t`, min 3s fill time; email shape check; field length caps; `markets` must be a subset of `lib/signal-filters.ts`'s `FILTER_COMMODITIES` symbols). Persistence is `lib/lead-store.ts` against the new `newsletter_subscribers` / `lead_requests` tables (`supabase/migrations/20261103120000_lead_intake.sql`, **written, not yet applied** — see `16_MIGRATION_CHECKLIST.md`). Mail is `lib/lead-mail.ts` via the existing Resend account/sender. Each route is a thin wrapper around an injectable-deps handler in `lib/*-handler.ts` (same pattern as `lib/events-post-handler.ts`), so route tests mock the store/mail functions rather than hitting Supabase/Resend.

#### `POST /api/subscribe`

- **Description**: Newsletter sign-up. Inserts a `pending` row, sends a confirmation mail with a `confirm`/`unsubscribe` link pair. If the mail can't be sent (no `RESEND_API_KEY`, or a Resend error) the pending row is deleted and the response is 503. An email that already has a row (any status) gets the exact same `200 { ok: true }` as a brand-new sign-up — no enumeration. A 4th sign-up attempt for the same email within 24h is `429`.
- **Auth**: None. Rate-limited by IP (`rateLimitOrPass`) and, independently, by email inside the DB (`lead-store.ts`'s `isRateLimited`, max 3 rows/24h before the 4th is refused).

#### `GET /api/subscribe/confirm?t=<token>`

- **Description**: The link in the confirmation mail. Looks up `confirm_token_hash = sha256(t)` on a `pending` row, flips it to `confirmed`, clears the hash. Always redirects — to `/subscribe/confirmed`, or `/subscribe/confirmed?state=invalid` for a missing/bad/already-used token.
- **Auth**: None.

#### `GET /api/unsubscribe?t=<token>` / `POST /api/unsubscribe`

- **Description**: GET just forwards the token to the `/unsubscribe` page (no DB write). POST sets the row `unsubscribed` and always returns `200 { ok: true, message }` — an unknown token looks identical to a real one. POST also serves mail clients' RFC 8058 one-click `List-Unsubscribe-Post` (token read from the query string, not the form-urlencoded body).
- **Auth**: None.

#### `POST /api/leads`

- **Description**: Walkthrough / professional-access request from `/walkthrough`. Inserts into `lead_requests` (`kind`, `markets[]`, free-text fields). If `LEADS_NOTIFY_EMAIL` is set, awaits an internal notification mail — a notify failure never fails the 200, the row is already saved. A 4th request for the same work email within 24h is `429`.
- **Auth**: None. Same IP + per-email DB rate limiting as `/api/subscribe`.
