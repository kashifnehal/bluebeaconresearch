# 05_API.md — Complete API Reference

> **📍 Doc status — current as of 2026-09-26** for `/docs`, `sort=relevance`, the `sort=severity` ordering fix, and BFF-reads-Supabase (not a Fastify proxy). `claude/23_TODO.md` is not in this repo.
>
> ⚠️ UPDATED 2026-12-12 (TASK HEALTH-3 Part 1) — fixed the Supabase 409 "Too many concurrent token refresh requests" error on `/api/signals/driver-breakdown`, `/api/prices`, `/api/signals`, `/api/cot`, `/api/alerts/recent`, `/api/signals/pulse`, and `/how-it-works`: `getRouteSupabaseClients()` now shares one cached auth client (keyed by the exact Supabase auth cookie value, 10s TTL) across concurrent calls instead of minting a new one per call, so GoTrue sees at most one refresh per session instead of a race. No proxy, cookie, or public-API change. Full detail: `docs/brain/05_API.md`, `docs/brain/LIVE_TODO.md`.
>
> ⚠️ UPDATED 2026-11-30 (TASK W8 Part 1) — `GET /api/signals/attribution` now returns at most 2 results (was 10), direct-asset-match only (no same-region widening), closest-in-time-first with near-duplicate titles collapsed, and a new `noRecordBefore` response for a timestamp before BBR's first-ever stored signal. Frontend panel renamed/extracted to `ChartAttributionPanel.tsx`. Full detail: `docs/brain/05_API.md`.

> ⚠️ NEW 2026-11-17 — new admin-only `GET /v1/admin/db-probe-history`, Redis-only (no DB query), backing a future database-health chart: raw probe history plus a p50/p95/longest-failure-streak summary. Full detail: `docs/brain/05_API.md`.
>
> ⚠️ UPDATED 2026-11-09 — `GET /api/signals/:id` records `signal_row` and `stream_rest` on a 200 when `SERVER_TIMING` is `true`. The event page no longer fetches this route from the browser for its main payload. Full detail: `docs/brain/05_API.md`.

> ⚠️ UPDATED 2026-11-09 — `GET /api/signals` search + relevance keeps `total` on the same default window as the rows and may include `olderMatches`. Full detail: `docs/brain/05_API.md`.

> ⚠️ UPDATED 2026-11-09 — `GET /vendor/maplibre/:file` serves the MapLibre worker and its shared chunk from the installed package. The map no longer loads those files from unpkg. Basemap URL and attribution unchanged. Full detail: `docs/brain/05_API.md`.

> ⚠️ UPDATED 2026-11-09 — `GET /api/signals`, `GET /api/alerts/recent`, and `GET /api/signals/source-stats` now explicitly send `Cache-Control: private, no-store` on every response — all three read the requester's own session and branch on it (empty/narrowed feed, user-scoped alert rows, or a 401), so none is safe for a shared cache. `GET /api/calendar/values` and `GET /api/calendar/feed` were checked and already send their own correct public cache headers. `GET /api/prices` unchanged. Full detail: `docs/brain/05_API.md`.

> ⚠️ UPDATED 2026-11-09 (TASK W2-DB) — `GET /api/signals` selects an explicit column list instead of `"*"` and only requests an exact row count where the result is actually used (a real widen/stop decision or a number shown to the user), not on every internal query. Response shape and every query param are unchanged. Full detail: `docs/brain/05_API.md`.

> ⚠️ UPDATED 2026-10-17 — `GET /api/health` is public, unauthenticated, and unmetered. It returns `{"status":"ok"}` with HTTP 200 and `Cache-Control: no-store`. No database, Upstash, or other service call. Full detail: `docs/brain/05_API.md`.

> ⚠️ UPDATED 2026-10-17 — `GET /api/ingestion/status` adds `newestStoredArticleAt` for an admin. Full detail: `docs/brain/05_API.md`.

> ⚠️ UPDATED 2026-10-16 — `GET /api/signals/:id` calls `get_event_price_bundle` for the event quotes. The migration is written, not applied. Until then the route keeps the three price reads per commodity impact. Any other function error leaves the quotes empty. Full detail: `docs/brain/05_API.md`.
>
> ⚠️ UPDATED 2026-10-16 — Public price 200s use a 30-second edge cache. The signal list and recent alerts stay uncached. Event detail overlaps two independent reads. Full detail: `docs/brain/05_API.md`.

> ⚠️ UPDATED 2026-10-16 — Read-only web GETs verify the access token locally. A banned or deleted user keeps read access until the access token expires. `getUser()` stays on writes and account routes. Full detail: `docs/brain/05_API.md`.

> ⚠️ UPDATED 2026-10-16 — `GET /api/ingestion/status` is admin-only. A missing session or a non-admin user gets 404. Full detail: `docs/brain/05_API.md`.

> ⚠️ UPDATED 2026-10-16 — `GET /api/signals/:id` starts the flag-time and latest quotes with the other optional reads. The report-time quote still waits for the earliest raw-event stamp. Three queries per commodity impact. Full detail: `docs/brain/05_API.md`.

> ⚠️ UPDATED 2026-10-16 — `GET /api/signals`, when the handler throws and there is no cached payload, still returns 200 and adds `degraded: true`. The cached payload path is unchanged. Full detail: `docs/brain/05_API.md`.

> ⚠️ UPDATED 2026-10-16 — `GET /api/signals/:id` stops waiting after 6000 ms on the optional reads and price lookups and names skips in `degraded` (`426de2c`). Full detail: `docs/brain/05_API.md`.

> ⚠️ UPDATED 2026-10-15 — `GET /api/signals/pulse?symbol=` counts signals published in the last 24 hours and the 24 hours before, for a known commodity, news-only commodity, or forex pair. Full detail: `docs/brain/05_API.md`.

> ⚠️ UPDATED 2026-10-15 — `GET /api/signals/:id` adds `firstReportAt`, `firstReportKind`, `firstFetchedAt`, `priceAtFlagged`, and `priceAtFlaggedDate`. The at-report quote uses the earliest linked report time. Full field detail: `docs/brain/05_API.md`.
>
> ⚠️ UPDATED 2026-10-15 — `GET /api/signals/driver-breakdown` allows `_` in `symbol` and still `400`s an unknown symbol. `GET /api/signals` uses the same charset on commodity, forex, and saved-preference symbols. Attribution `asset` is unchanged (`^[A-Z0-9]+$`). Full detail: `docs/brain/05_API.md`.
>
> ⚠️ UPDATED 2026-10-15 — `GET /api/signals/:id` sends `Server-Timing` only when `SERVER_TIMING` is exactly `true`. Body, status codes, and queries are unchanged. This route does not call the rate limiter. Full header detail: `docs/brain/05_API.md`.
>
> ⚠️ UPDATED 2026-10-14 — `GET /v1/prices/history-5y/:symbol` returns 404 for a news-only commodity (`provider: "none"`). `GET /api/prices` still lists the 18 priced symbols only. Full endpoint detail: `docs/brain/05_API.md`.
>
> ⚠️ UPDATED 2026-10-14 — `GET /api/prices/history` (`apps/web`) accepts optional `points` (integer, clamped 2..60) only together with `days`. The paged window is then reduced to the last price in each equal time bucket (`bucketLastPrice`); empty buckets are skipped. No `days` still returns the last 12 snapshots. The watchlist sparkline uses `days=7&points=14`. Full endpoint detail: `docs/brain/05_API.md` §2.4.
>
> ⚠️ UPDATED 2026-10-11 (ADR 042/D46) — the Next.js BFF's `GET /api/prices/history` and `GET /api/prices` (`apps/web`, not the Fastify `/v1` API below) were returning empty price data for logged-in users: both built a cookie client against the raw Supabase project URL, but login's cookies are scoped to the separate auth-proxy URL. Both now resolve auth/data through `getRouteSupabaseClients()`; `/api/prices/history` 401s with no user in production and returns `502` (not a silent empty `200`) on a real DB failure. Full endpoint detail: `docs/brain/05_API.md` §2.4.
>
> ⚠️ UPDATED 2026-09-19 — Fastify Swagger UI at `/docs` is **not** a public developer portal. Registers only when `NODE_ENV` is `development` or `test`. Live production previously returned 200 + OpenAPI JSON with no auth. Global Fastify rate limit in code is 60/min in-memory (`apps/backend/src/app.ts`), not the 100/min Redis figures below (those are stale planning numbers).
>
> ⚠️ UPDATED 2026-09-13 (#138) — Next.js BFF `apiError()` shape is unchanged (`{ error: { code, message } }`). DB/config failures now use `apiErrorLogged()` so `message` is a fixed user-safe sentence; provider `.message` is `console.error` only. Fastify `/v1` contract untouched.

**Base URL (production):** https://api.bluebeaconresearch.com
**Base URL (development):** http://localhost:3001
**API Version:** v1 (all routes prefixed /v1/)
**Framework:** Fastify 4, Node.js 20
**Classification: Internal — CTO Level**

---

## 1. AUTHENTICATION

All protected endpoints require one of:

**Option A — JWT Bearer Token (web users)**
```
Authorization: Bearer <supabase_access_token>
```
The access token is the Supabase JWT issued at login. Expires every 3600 seconds. Frontend handles refresh automatically via @supabase/ssr.

**Option B — API Key (programmatic access)**
```
x-api-key: bb_live_<64 hex chars>
```
Requires Pro or API plan tier. Keys managed in /settings.

**Auth middleware logic (auth.middleware.ts):**
1. Check Authorization: Bearer header → verify against Supabase JWT secret → extract user_id
2. Else check x-api-key header → SHA-256 hash → lookup api_keys table → extract user_id, increment call_count
3. If neither → return 401 `{ error: "Unauthorized" }`
4. Attach to request: `request.user = { id, plan_tier, email }`

---

## 2. RATE LIMITING

**Global:** 100 requests/minute per IP (via @fastify/rate-limit + Upstash Redis)
**Auth endpoints:** 20 requests/minute per IP
**Telegram webhook:** 30 requests/minute per IP
**Health check:** Excluded from rate limiting
**On 429:** `{ "error": "Rate limit exceeded", "retryAfterSeconds": 60 }`

---

## 3. STANDARD RESPONSE FORMATS

**Success:**
```json
{ "data": { ... }, "meta": { ... } }
```

**Error:**
```json
{ "error": "Human readable message", "code": "MACHINE_CODE", "details": { ... } }
```

**Paginated:**
```json
{
  "data": [...],
  "meta": {
    "total": 1247,
    "page": 1,
    "limit": 20,
    "nextCursor": "2026-08-01T12:00:00Z"
  }
}
```

---

## 4. ENDPOINTS — COMPLETE REFERENCE

### 4.1 Health

#### GET /health
No auth required. Not rate limited. Used by Railway health checks.

**Response 200:**
```json
{
  "status": "ok",
  "uptime": 3847.2,
  "timestamp": "2026-08-11T08:00:00Z",
  "version": "2.4.0"
}
```

#### GET /v1/health/pipeline
No auth required. Returns status of all background workers.

**Response 200:**
```json
{
  "gdeltLastRun": "2026-08-11T07:45:00Z",
  "gdeltEventsLastHour": 42,
  "signalsLast1h": 8,
  "pricesAgeMinutes": 12,
  "alertsLast24h": 156,
  "status": "healthy"
}
```
Status values: `"healthy"` | `"degraded"` | `"offline"`
- healthy: all counts > 0 and prices < 20 min old
- degraded: some counts zero or prices 20–60 min old
- offline: prices > 60 min or no signals in 2+ hours

---

### 4.2 Signals

#### GET /v1/signals
Returns paginated signal feed. Auth required.

**Query params:**
| Param | Type | Default | Description |
|-------|------|---------|-------------|
| severity | integer | — | Min severity (1–10) |
| minSources | integer | — | Min `sources_count` (2026-09-30) |
| region | string | — | Filter by region slug |
| commodity | string | — | Filter by asset symbol (USOIL etc) |
| category | string | — | Filter by event_category |
| sort | string | severity | "severity", "newest", or "relevance" (new 2026-09-20 — see below) |
| limit | integer | 20 | Max 100 for API tier, 20 otherwise |
| cursor | string | — | ISO timestamp for cursor pagination |
| is_breaking | boolean | — | Filter breaking signals only |

**Response 200:**
```json
{
  "data": [
    {
      "id": "uuid",
      "title": "Iranian naval exercises near Strait of Hormuz",
      "summary": "IRGC naval vessels conducting exercises...",
      "ai_analysis": "Full Claude briefing text...",
      "severity": 9,
      "confidence": 0.87,
      "event_type": "naval_exercise",
      "event_category": "conflict",
      "country": "Iran",
      "region": "middle-east",
      "lat": 26.5667,
      "lng": 56.25,
      "sources_count": 4,
      "commodity_impacts": [
        { "asset": "USOIL", "direction": "up", "confidence": 0.84 },
        { "asset": "UKOIL", "direction": "up", "confidence": 0.81 }
      ],
      "classification_method": "claude",
      "media_impact_entity": null,
      "event_category": "armed_conflict_security",
      "market_mechanism": "Strait risk premium on seaborne crude.",
      "is_preview": false,
      "source_confirmation": "reported",
      "materiality_pass": true,
      "price_at_signal": { "USOIL": 84.20, "capturedAt": "2026-02-28T03:42:00Z" },
      "sanctions_matches": [],
      "shipping_proximity": {
        "chokepoint": "Strait of Hormuz",
        "distanceKm": 22,
        "oilPct": 19
      },
      "consumer_impact": "Likely to increase petrol and cooking gas prices within 2–4 weeks.",
      "is_breaking": true,
      "is_active": true,
      "created_at": "2026-02-28T03:42:00Z"
    }
  ],
  "meta": {
    "total": 847,
    "limit": 20,
    "nextCursor": "2026-02-28T02:30:00Z"
  }
}
```

**Plan restrictions:**
- Free tier: signals older than 4 hours only (WHERE created_at < NOW() - INTERVAL '4 hours')
- Analyst+: real-time
- Limit: API tier can request up to 100, all others max 20

**Caching:** Results not cached server-side (always fresh). TanStack Query on frontend caches 30 seconds.

---

#### GET /v1/signals/latest
Returns 5 most recent signals. Used by landing page live preview and dashboard right sidebar. No plan restriction. Explicit select includes `media_impact_entity` (#142).

> ⚠️ UPDATED 2026-09-13 (#141 / #143) — Fastify `/v1/signals` already returns the #141 columns via `select("*")`. Next.js BFF `/api/signals` and `/api/signals/:id` map `eventCategory`, `marketMechanism`, and `isPreview` for the MARKET IMPACT ASSESSMENT box. `/api/signals/:id` also returns `currencyPairImpacts`.
> ⚠️ UPDATED 2026-09-20 (#143 leftover) — `/api/signals/:id` now also maps `novelty` / `sourceConfirmation` / `materialityReasoning` (null-safe). List `/api/signals` does not. Still unmapped: `relevance` / `materialityPass`.
> ⚠️ UPDATED 2026-09-21 (#178) — list `GET /api/signals` now maps the same three fields with the same parsers as `:id`. Still unmapped: `relevance` / `materialityPass`.
> ⚠️ UPDATED 2026-09-26 (market-impact magnitude/time-horizon) — `GET /api/signals/:id` response gains `marketImpactMagnitudes`, one entry per named commodity/currency-pair asset: a median-of-`|actual_pct_change|` 24h magnitude + sample size from `signal_outcomes`, gated at `MIN_SAMPLE_SIZE = 20` (same constant as `/v1/accuracy`), plus a "within hours"/"within a day"/"multi-day" label from whichever checkpoint (1h/4h/24h/48h) shows the largest median move among checkpoints that individually clear the gate. List `GET /api/signals` does not get this field. Full detail: `docs/brain/05_API.md`.
> ⚠️ UPDATED 2026-09-28 (#216) — both `GET /api/signals` and `GET /api/signals/:id` now map a new `invalidationCondition` field (null-safe, same pattern as `marketMechanism`/`materialityReasoning`) from `signals.invalidation_condition`. Surfaced in the UI on the event detail Analysis tab only, not the card/feed/drawer (ADR 032/D36). Full detail: `docs/brain/05_API.md`.

> ⚠️ UPDATED 2026-09-27 (Phase 2 of #227 — historical-pattern chart) — each `marketImpactMagnitudes[asset]` entry also gains `checkpoints`, the same per-checkpoint median move/sample-size at every 1h/4h/24h/48h checkpoint that clears the gate (not just 24h) — no new DB query, computed from the row set the route already fetches. Full detail: `docs/brain/05_API.md`.

> ⚠️ UPDATED 2026-10-10 (`3dc96e6`) — each `marketImpactMagnitudes[asset]` entry also gains `baselines`: a matched baseline of ordinary `commodity_prices` windows for the same asset/window length, weighted to the tracked signals' event-start-hour distribution, one per 1h/4h/24h/48h window that clears the sample-size gate. No duplicate `signal_outcomes` query. Full detail: `docs/brain/05_API.md`.
>
> ⚠️ UPDATED 2026-10-10 (P-TA-5 — baseline fetch speed/paging) — `baselines` can now be absent/empty for an asset when the underlying fetch is slow: both routes race it against a 3s timeout (`BASELINE_FETCH_TIMEOUT_MS`) rather than block the response. Full detail: `docs/brain/05_API.md`.

> ⚠️ UPDATED 2026-10-14 (faster outcome reads) — `signal_outcomes` pages after the first are read together, a successful read is cached 5 minutes, and the commodity-price read starts before the outcome wait. Response shape and the 3s baseline limit are unchanged. Full detail: `docs/brain/05_API.md`.

> ⚠️ UPDATED 2026-11-09 — `GET /api/signals/:id` also returns `ownOutcomes` (this signal's own stored move per asset once an outcome exists). Full detail: `docs/brain/05_API.md`.

> ⚠️ UPDATED 2026-09-28 (dead default-window filter + severity-primary sort fix) — `GET /api/signals` list: (1) the default (no `window` param) time filter is now a real `event_date >= 24h` cutoff — was `event_date >= 24h OR is_active = true`, a no-op since `is_active` is true on 100% of rows; (2) the default `sort` (`"severity"`) now reuses the same recency+severity blended rank as `sort=relevance` instead of pure `severity DESC`, so an old high-severity signal can no longer permanently outrank a fresh lower-severity one; (3) `signal-filters.ts`'s feed-visibility floor `DEFAULT_FILTERS.minSeverity` dropped 6 → 4. Full detail: `docs/brain/05_API.md`, `docs/brain/15_INGESTION_PIPELINE.md` §5.1/§5.4.
> ⚠️ UPDATED 2026-09-29 (tiered feed-fill fallback + "Just In" zone) — `GET /api/signals` list, default (no `window` param) path only: the fixed 24h cutoff above now widens to 72h then 7d if the candidate count is below 12, and stops there. Response gains `resolvedWindow: "24h"|"72h"|"7d"` and `justIn: Signal[]` (top 5 of that candidate set by `event_date` DESC, ids excluded from `signals`), both fields present only on this path. Dashboard's featured-card pick (`app/(dashboard)/dashboard/page.tsx`) now uses `justIn[0]`, replacing the old hardcoded `severity >= 8` hunt. Full detail: `docs/brain/05_API.md`, `docs/brain/15_INGESTION_PIPELINE.md` §5.1/§5.4.
>
> ⚠️ UPDATED 2026-09-29 (infinite scroll, v0.125.0) — `GET /api/signals` list, default path, beyond page 1 only: the tiered window above no longer applies past page 1. Pagination continues from the full active+severity set with no time cutoff via a real database keyset cursor (opaque `page` token — clients must pass it back verbatim, never construct one). `total`/`hasMore` reflect the real count; new `oldestEventDate` field appears only once pagination genuinely exhausts the set. Explicit `window` values and `sort=newest`/`sort=confidence` are unaffected. Full detail: `docs/brain/05_API.md`, `docs/brain/14_CHANGELOG.md` v0.125.0.

> ⚠️ UPDATED 2026-09-29 (archive/search, v0.126.0) — `GET /api/signals?mode=archive` opt-in branch for `/archive`: no default severity floor, no recency cutoff, optional `from`/`to`, title/summary `search`, keyset cursor on `(event_date, id)`. Feed callers unchanged. Full detail: `docs/brain/05_API.md`, `docs/brain/14_CHANGELOG.md` v0.126.0.
> ⚠️ NEW 2026-09-30 (min-sources filter) — both `GET /api/signals` (Next.js BFF) and Fastify `GET /v1/signals` gain an optional `minSources` query param, `.gte("sources_count", minSources)`, same pattern as `severity`. Dashboard + map `FilterBar` gained a matching min-sources select (`FilterBarValue.minSources`, default `1` = no filtering). Full detail: `docs/brain/05_API.md`, `docs/brain/06_COMPONENTS.md`.
> ⚠️ NEW 2026-09-27 (#227 calendar integration) — new `GET /api/market-impact?assets=A,B,C` gives the same magnitude/time-horizon shape at the **asset** level (no signal ID needed), for the Economic Calendar. Reuses the same `signal_outcomes` paging query (extracted to a shared `fetchSignalOutcomeRows()`) and the same pure functions as this route — not a duplicate query. Full detail: `docs/brain/05_API.md`.

> ⚠️ UPDATED 2026-10-10 (`3dc96e6`) — response also gains `baselines` per asset, same shape/fields as the per-signal route above. Full detail: `docs/brain/05_API.md`.
> ⚠️ UPDATED 2026-10-10 (P-TA-5) — same timeout behavior as the per-signal route above: `baselines` can be absent/empty for an asset if the fetch is slow. Full detail: `docs/brain/05_API.md`.
> ⚠️ UPDATED 2026-10-14 — same outcome-row cache and price prefetch as the per-signal route above. Response shape unchanged. Full detail: `docs/brain/05_API.md`.
> ⚠️ UPDATED 2026-09-20 (search-quality fix) — the `search` param row above was removed: this Fastify route's actual zod query schema never had one (confirmed reading `apps/backend/src/routes/signals.ts`) — that row was aspirational, not real. Command-palette-style text search only exists on the Next.js BFF `/api/signals` (§6 below), which reads Supabase directly rather than proxying here (also corrected below — a stale claim this ship found). New `sort=relevance` blends recency+severity in application code (`rank_score = severity / (hours_since_created_at + 2)^1.8`, `apps/backend/src/lib/relevance-rank.ts`) over a candidate window (existing filters still apply), then slices the requested page — added for parity with the BFF route's new relevance sort, though nothing currently calls it on this Fastify surface.

**Response 200:**
```json
{ "data": [ /* 5 signal objects, brief format */ ] }
```
Cached in Redis key `signal:latest` TTL 60 seconds.

---

#### GET /v1/signals/:id
Returns single signal with full detail. Auth required.

**Response 200:** Full signal object as above.
**Response 404:** `{ "error": "Signal not found" }`

---

#### GET /v1/signals/:id/chat  (#111, `dcdc877`; paging added AUDIT_276/W5-PAGE-BACKEND)
Returns this user's chat turns for this signal, oldest first within the page. Auth required (`requireUser`). Rows live in `signal_chat_messages` (RLS: user owns their rows; the Fastify route uses the service-role client).

**Query params:** `limit` (default 50, max 100), `before` (an earlier page's oldest `created_at`, for "Load older messages"). No params → most recent `limit` messages.

**Response 200:** `{ "data": [{ "id", "role": "user"|"assistant", "content", "created_at" }], "hasMore": boolean, "nextBefore": string | null }`

**⚠️ UPDATED 2026-09-12** — `CHAT_ALLOWED_EMAILS` allowlist (fail closed if unset) → `403 { "error": "chat_early_access_only" }` before history is returned.

---

#### POST /v1/signals/:id/chat  (#111, `dcdc877`)
Sends one follow-up question about **this signal only**. Auth required. Body: `{ "message": string }` (1–2000 chars).

Gates (in order):
- `CHAT_ALLOWED_EMAILS` miss or unset → `403 { "error": "chat_early_access_only" }` (manual early-access; not billing — replace once #84 exists)
- `planTier === "free"` → `403 { "error": "premium_required" }` (today every signup is `pro`, so this is a no-op; left in place)
- 30 user-role messages / rolling 24h → `429 { "error": "rate_limited" }` (fails **closed** on a count-query error)
- 5 user-role messages / 5 minutes → `429 { "error": "rate_limited_burst" }`
- Chat daily Anthropic budget exceeded → `503 { "error": "ai_temporarily_unavailable", "message": "BBR's AI usage limit for today has been reached, please try again tomorrow" }`
- Missing signal → `404 { "error": "Not found" }`

Then: cheap relevance pre-check (heuristic, then a tiny Haiku call if needed). Advice / off-topic return a fixed string and skip Sonnet. Relevant → `chatAboutSignal()` (`claude-sonnet-5`, last 10 prior turns, grounded in this signal plus handed `raw_events` URLs; reply may end with `---SOURCES---` of those URLs only).

**⚠️ UPDATED 2026-09-12** — unexpected throw still → `503 { "error": "ai_temporarily_unavailable" }`. Budget-exceeded uses the same error code with the distinct message above.

**Why this shape:** the event-page chat must never become general market advice. Grounded generation of **this** signal only — not retrieval (D21 / ADR 017, `18_AI_ENGINE.md` §3b). Same buy/sell prohibition as `generateAnalysis()` (**#103**, also #120), plus an explicit refusal of personalized-position questions ("I hold 200 barrels…") because a one-user chat sits closer to the publishers' exclusion boundary than a briefing. Web UI never calls Fastify directly — see §6 `signals/[id]/chat/route.ts`.

---

#### GET /v1/signals/attribution-backfill  (#207/#228 chart attribution, Phase 2 — 2026-09-28)
Only called server-to-server from `signals/attribution/route.ts`, only when its own DB-first lookup finds nothing. Auth required (`requireUser`). Query: `asset` (`^[A-Z0-9]+$`), `timestamp` (ISO 8601), both required.

Queries GDELT's historical DOC 2.0 archive (`STARTDATETIME`/`ENDDATETIME`, same 7-day lookback) scoped to the asset's display name + ticker, classifies the top 3–5 candidates by proximity to the timestamp with the existing `ClaudeService.classifyEvent()` (no new prompt), discards anything not classifier-tagged to the requested asset, and writes survivors through the normal `raw_events` → materiality gate → `signals` path (`is_backfilled: true`).

**Response 200:** `{ "results": [{ "id", "title", "eventDate", "hoursBefore", "severity", "backfilled": true }] }`, sorted by severity. Empty on no hits or any upstream error — never a 4xx/5xx on a GDELT/Anthropic failure.

A backfilled signal deliberately never triggers `dispatchAlertsForSignal` (see D34 in `10_DECISIONS.md`) but otherwise behaves like any other signal. Draws from the **ingestion** Anthropic budget bucket (hardcoded inside `classifyEvent()`), not `chat`. Full detail, including the not-yet-applied migration this depends on, in `docs/brain/05_API.md`.

---

#### GET /api/signals/pulse (Next.js BFF, 2026-10-15, all-assets mode 2026-10-17)
Powers the watchlist symbol page's pulse tiles, and (new) the same tiles at the top of the dashboard home. Query: `symbol`, now optional — omitting it entirely (not just leaving it blank) is "all assets": every signal in the window, no asset filter. With a symbol, counts signals by `created_at` over the last 24 hours and the prior 24 hours. Forex reads both impact columns and de-dupes by id. Unknown symbol is `400`. Failure responses carry `error` and no counts. Full detail: `docs/brain/05_API.md`.


#### GET /api/cot (Next.js BFF, 2026-10-17)
Last 52 weeks of CFTC managed-money positions for one symbol from `public.cot_positions`. Query: `symbol` (same validation as the pulse route; unknown is `400`). Returns `{ available: true, symbol, rows: [{ reportDate, long, short, net, spread }] }`, oldest first. A missing table or column (`42P01`, `PGRST205`, `42703`) returns `{ available: false }` with `200`. Other database errors are `500` with `no-store`. Rows carry `Cache-Control: public, s-maxage=3600, stale-while-revalidate=86400`. Public data, no session check, rate-limited with `rateLimitOrPass('cot:<ip>')`. Full detail: `docs/brain/05_API.md`.
---

#### GET /api/calendar/values (Next.js BFF, 2026-10-27)
Powers the Economic Calendar's "Latest official figures" panel. Latest two periods per series for two fixed series (crude oil stocks, Lower 48 natural gas storage) from `public.economic_event_values`. Same auth/caching approach as `/api/cot`. Returns `{ values: [] }` with `200` when the table does not exist yet, the query errors, or there are no rows — the table ships separately, so this route works ahead of it. Full detail: `docs/brain/05_API.md`.
---

#### GET /api/calendar/feed (Next.js route, new 2026-11-04)
Public RFC 5545 `.ics` subscribe feed for the Week Ahead page's 39 events — `webcal://` link next to the existing one-time export button, so a calendar app re-pulls it on its own schedule instead of going stale. No auth, no database call, static response, deterministic output (fixed `DTSTAMP`, sorted events). Never includes forecast/previous/actual. Ends where the underlying data ends (EIA/USDA to 2026-12-16, FOMC/ECB/BOJ/BLS to 2027-01-13). Full detail: `docs/brain/05_API.md`.
---

#### GET /api/signals/driver-breakdown (Next.js BFF, doc 278 Part A, 2026-10-01; forex fix 2026-10-01; error-flag fix 2026-10-02)
Powers the watchlist symbol page's stacked-area "Signal Drivers" chart. Query: `symbol`, `from`, `to` (ISO). Groups signals matching that asset by UTC day + `event_category`, paged with `.range()`. `symbol` must match `^[A-Z0-9_]+$` and be in `COMMODITIES`, `NEWS_ONLY_COMMODITIES`, or `FOREX_PAIRS` (2026-10-15). A forex symbol queries **both** `currency_pair_impacts` and `commodity_impacts` and de-dupes by signal id (a pair can be tagged in either or both — a single-column query undercounted); a commodity symbol, including one in `NEWS_ONLY_COMMODITIES` (2026-10-15), queries `commodity_impacts` only. Response: `{ "rows": [{ "date", "category", "count" }], "total" }`, or `{ "rows": [], "error": "rate_limited" | "db_error" | "unavailable" | "unauthenticated" }` on failure (still `200`) — every early-return failure path now carries an `error` flag, so the frontend never mistakes a failure for the honest empty state of a real zero-signal instrument (e.g. COPPER, XAGUSD). The frontend throws on any `error` value (react-query retries twice) and shows "Sign in to see driver data." for `unauthenticated` or a generic "couldn't load" state with a Retry button otherwise. `category` is a real `EventCategory` value or `"uncategorized"` when `event_category IS NULL` (true for most historical signals, a real data-quality gap — see `docs/brain/05_API.md` for detail). Implemented in `apps/web` only, same pattern as `/api/signals/attribution` — no backend route added.

---

#### POST /v1/search/assist  (Cmd+K search assist, 2026-09-19)
Auth required. Body: `{ "query": string }` (2–200 chars). RAG over `search_content_embeddings` (real page copy + #155 FAQ), then one Haiku sentence if cosine similarity clears the model threshold. Chat daily Anthropic budget (`isAnthropicBudgetAvailable("chat")` / `assertAnthropicBudget("chat")`). Below threshold or `NO_ANSWER` → `{ "status": "no_confident_answer" }` (200). Budget exceeded → `503 ai_temporarily_unavailable` with the same daily-limit message as #111. Next.js BFF: `app/api/search/assist/route.ts`. See `18_AI_ENGINE.md` §3c.

---

#### GET /v1/signals/stream (SSE)
Server-Sent Events stream of new signals. Auth required. Analyst+ plan.

**Headers set:**
```
Content-Type: text/event-stream
Cache-Control: no-cache
Connection: keep-alive
X-Accel-Buffering: no
```

**Event format:**
```
data: {"id":"uuid","title":"...","severity":8,...}\n\n
```

**Heartbeat (every 30s):**
```
: heartbeat\n\n
```

**Connection behavior:**
- Polls Supabase every 60 seconds for signals newer than lastSeenAt
- Max connection duration: 5 minutes (then client reconnects)
- Free tier: 300-second polling interval
- On disconnect: client reconnects with exponential backoff (1s, 2s, 4s, max 30s)

---

### 4.3 Prices

#### GET /v1/prices
Returns all current commodity prices. Auth required.

**Response 200:**
```json
{
  "data": [
    {
      "symbol": "USOIL",
      "price": 84.20,
      "change_24h": 1.30,
      "change_pct_24h": 1.57,
      "high_24h": 85.10,
      "low_24h": 82.90,
      "fetched_at": "2026-08-11T07:45:00Z"
    }
  ]
}
```
Cached in Redis: per symbol, TTL 900s. Fallback to hardcoded FALLBACK_PRICES if Redis miss.

#### GET /v1/prices/:symbol
Single commodity price. Useful for signal card price display.

**Response 200:** Single price object.
**Response 404 → fallback:** Returns last known price from Redis, never returns 404 to prevent broken UI.

---

### Accuracy — GET /v1/accuracy (#121, 2026-09-11)

Public aggregation of stored outcomes. No auth (same posture as the two Prices endpoints
above — public/informational, not personal). As of 2026-11-07 (`1010e80`) it reads
`signal_outcomes` rows at 1, 4, 24, and 48 hours and returns each horizon on its own.
It never live-recomputes against `commodity_prices`.

**Response 200:**
```json
{
  "overall": {
    "total_scored": 2390,
    "correct": 1124,
    "hit_rate": 0.4703,
    "not_enough_history": false,
    "avg_move_when_correct": 2.49,
    "sample_size_note": 2390,
    "volatile_neutral_summary": { "total": 575, "fraction_above_threshold": 0.454, "threshold_pct": 2 },
    "date_range": { "earliest": "2026-08-09T20:49:23+00:00", "latest": "2026-09-09T13:30:00+00:00" }
  },
  "by_asset": { "USOIL": { "...same shape as overall..." } },
  "min_sample_size": 20,
  "volatility_threshold_pct": 2,
  "flat_threshold_pct": 0.5,
  "generated_at": "2026-09-11T14:09:08.504Z"
}
```
Per-asset (or overall) `hit_rate` is `null` and `not_enough_history: true` below
`min_sample_size` (20 — a judgment call, easy to retune) — a headline percentage on
a tiny sample is more misleading than useful. `sample_size_note` is always returned
alongside `hit_rate`, never one without the other. `volatile_neutral_summary` (moves
≥2% counted as "the volatility call played out") is reported separately and never
blended into `hit_rate`, since a volatile/neutral call has no single correct
direction to score against.

> Updated 2026-11-07 (`1010e80`). The response also includes `checkpoints` (one object
> per 1, 4, 24, and 48 hour horizon, each with `up` and `down`), `by_asset_checkpoint_hours`
> (48, the horizon `by_asset` and `overall` still use), and a top-level `date_range`
> spanning every horizon. The same 20-call floor applies to the horizon rate and to
> each direction's own rate. No Cache-Control header is set. Backs `/accuracy`.
>
> Updated 2026-11-08 (`f12c123`). Top-level `flat_threshold_pct` is 0.5, shared with
> outcome scoring. A smaller absolute move is flat and is not a correct up or down call.
>
> Updated 2026-11-09. Each checkpoint and `overall` also return `flat_share` and
> `market_rose_share`. The public `/accuracy` page no longer prints a hit-rate
> headline; it shows scored counts, flat share, up/down right/wrong counts, and the
> baseline. Read-only audit script: `apps/backend/scripts/accuracy-audit.ts`.

---

### 4.4 Alerts

#### GET /v1/alerts/rules
Returns user's alert rules. Auth required.

**Response 200:**
```json
{
  "data": [
    {
      "id": "uuid",
      "name": "Middle East Energy Alerts",
      "regions": ["middle-east"],
      "commodities": ["USOIL", "UKOIL"],
      "min_severity": 8,
      "channels": ["telegram", "email"],
      "frequency": "immediate",
      "is_active": true,
      "created_at": "...",
      "last_triggered_at": "..."
    }
  ]
}
```

#### POST /v1/alerts/rules
Create new alert rule. Auth required.

**Request body:**
```json
{
  "name": "Middle East Energy Alerts",
  "regions": ["middle-east"],
  "commodities": ["USOIL"],
  "min_severity": 8,
  "channels": ["telegram"],
  "frequency": "immediate"
}
```
**Response 201:** Created rule object.
**Validation:** name required, min_severity 1–10, channels must be valid values.

#### PUT /v1/alerts/rules/:id
Update existing rule. Auth required. User must own the rule (RLS).

#### DELETE /v1/alerts/rules/:id
Delete rule. Auth required. User must own rule.

#### GET /v1/alerts/recent
Returns last 10 alerts sent to the user (for notification bell panel). Auth required.

**Response 200:**
```json
{
  "data": [
    {
      "id": "uuid",
      "signal_id": "uuid",
      "channel": "telegram",
      "status": "delivered",
      "delivered_at": "...",
      "signal": {
        "title": "...",
        "severity": 9
      },
      "created_at": "..."
    }
  ],
  "unread_count": 3
}
```

> ⚠️ UPDATED 2026-09-07 (#82) — the **Next.js web route** `GET /api/alerts/recent` (distinct from this Fastify endpoint; used by `/alerts` and the notification panel) now embeds more of the joined signal on each row: `ai_analysis`, `commodity_impacts`, `is_breaking`, plus a `sources[]` array (`{title, url, sourceLabel}`) resolved from `signals.raw_event_ids → raw_events.raw_data.url`. `?limit=` accepted up to 200. This powers the four-section alert card.

> ⚠️ UPDATED 2026-09-09 (#87 phase 3, `a102e68`) — `alert_rules` gained a `forex_pairs text[]` column mirroring `commodities`. The alert dispatcher matches a rule when its `forex_pairs` overlap a signal's `currency_pair_impacts`, OR'd with the commodity match; the daily digest folds `user_preferences.forex_pairs` into the same single containment OR. `GET /api/alerts/recent` now also joins `currency_pair_impacts`; the create-rule modal on `/alerts` and each event page carries a 6-pair forex multi-select. No `equity_tickers` — equity stays gated (ADR 013 / D17).

> ⚠️ UPDATED 2026-10-02 (PERS-Pn, migration **written, not yet applied to the live DB**) — `alerts_sent` gains a nullable `match_reason jsonb` column. `GET /api/alerts/recent`'s existing `select("*", ...)` already carries it through — no route code change. `dispatchAlertsForSignal()` writes `{ tier: 1|2|3, matched: { watchlist?, commodity?, region?, forex?: string[] } }` per matched rule: tier 1 = a signal asset is on the user's `watchlist_symbols`, tier 2 = commodity/forex AND region both matched, tier 3 = only one matched. Display/ordering only — never affects whether an alert sends. Same reason renders as one plain line in the chat delivery (`buildAlertBody()`) and on the `/alerts` web card. **Ship the migration before or with this backend change** — the existing unchecked `alerts_sent.insert()` call would otherwise have PostgREST reject the whole insert once the code sends an unrecognized column. Full detail: `docs/brain/05_API.md`, `16_MIGRATION_CHECKLIST.md`.

#### GET /api/alerts/rule-stats (Next.js, `apps/web/app/api/alerts/rule-stats/route.ts`, 2026-09-25, `f019cb9`)

New route, RLS-scoped `supabaseAuth` client (same pattern as `/api/alert-rules` and `/api/alerts/recent`), added for the `/alerts` page's per-rule 14-day match-trend chart. Two column-only queries against `alerts_sent` (never full match/signal records): a 14-day window (`rule_id, signal_id, created_at`) and an all-time window (`rule_id, signal_id`), both deduped by `signal_id` per rule/day server-side since one signal can have multiple `alerts_sent` rows (one per delivery channel). Returns `{ stats: [{ ruleId, totalMatches, dailyCounts: [{date, count}] }] }`, one fixed 14-day array per rule the user has ever had matches for. No new table/column — reuses existing `alerts_sent` shape.

#### GET /v1/alerts/accuracy
Returns 30-day signal accuracy stats. Auth required.

**Response 200:**
```json
{
  "total_alerts": 52,
  "correct_count": 38,
  "accuracy_pct": 73.1,
  "avg_move_pct": 3.8,
  "period": "30d"
}
```

---

### 4.5 Watchlist

#### GET /v1/watchlist
Returns user's watchlist entries with current prices. Auth required.

**Response 200:**
```json
{
  "data": [
    {
      "id": "uuid",
      "symbol": "USOIL",
      "alert_enabled": false,
      "price": {
        "symbol": "USOIL",
        "price": 84.20,
        "change_24h": 1.30,
        "change_pct_24h": 1.57
      },
      "active_signals": 2,
      "risk_level": "medium"
    }
  ]
}
```

#### POST /v1/watchlist
Add commodity to watchlist.
**Body:** `{ "symbol": "USOIL" }`
**Response 201:** Created entry with price data.

#### DELETE /v1/watchlist/:symbol
Remove from watchlist. Auth required.

---

### 4.6 Backtesting (corrected 2026-12-12, TASK NODATA-CONF-F1 Part 1 — this section previously described a route/response shape that was never actually built; see `docs/brain/05_API.md` §2.3 for full detail)

#### POST /api/backtesting (`apps/web`) and POST /v1/backtesting (`apps/backend`)
No real backtest engine exists (backlog #171). No auth gate; rate-limited on the web route. Request body: `eventType`, `region`, `commodity`, `horizon`, optional `from`/`to`.

**Response 200 (always, both routes):**
```json
{ "results": [], "available": false }
```

Before 2026-12-12 both routes generated fake `Math.sin`-based numbers (`isDemo: true`) instead; that generator is deleted, not hidden. No cache, no `backtest_cache` table.

---

### 4.7 API Keys

#### GET /v1/api-keys
Returns user's API keys (masked). Requires Pro/API plan.

**Response 200:**
```json
{
  "data": [
    {
      "id": "uuid",
      "name": "prod-trading-server",
      "key_prefix": "bb_live_abcd",
      "last_used_at": "...",
      "call_count": 4821,
      "is_active": true,
      "created_at": "..."
    }
  ]
}
```

#### POST /v1/api-keys
Create new API key. Returns raw key ONCE. Requires Pro/API plan. Max 5 per user.

**Body:** `{ "name": "prod-trading-server" }`

**Response 201:**
```json
{
  "id": "uuid",
  "name": "prod-trading-server",
  "key": "bb_live_a1b2c3d4...64hexchars",
  "key_prefix": "bb_live_a1b2",
  "warning": "Store this key securely. It will not be shown again."
}
```

#### DELETE /v1/api-keys/:id
Deactivate key. Auth required. User must own.

---

### 4.8 Webhooks

#### GET /v1/webhooks
Returns user's webhook endpoints. Auth required.

#### POST /v1/webhooks
Create webhook endpoint.
```json
{
  "url": "https://your-server.com/bbr-webhook",
  "name": "Trading Server",
  "filters": {
    "min_severity": 8,
    "regions": ["middle-east"],
    "commodities": ["USOIL"]
  }
}
```

#### POST /v1/webhooks/test
Test delivery to endpoint.
**Body:** `{ "endpoint_id": "uuid" }` or `{ "url": "...", "filters": {...} }`
**Response:** `{ "status_code": 200, "latency_ms": 234, "success": true }`

#### DELETE /v1/webhooks/:id

**Webhook payload delivered to user's server:**
```json
{
  "event": "signal.fired",
  "signal": { /* full signal object */ },
  "timestamp": "2026-08-11T08:00:00Z",
  "bbr_version": "2.4.0",
  "signature": "sha256=..."
}
```
Signature: HMAC-SHA256 of payload using webhook endpoint.secret.

---

### 4.9 Telegram

#### POST /v1/telegram/webhook
Receives Telegram bot updates. Not auth required (verified via Telegram token). Rate limited 30/min.

**Handles commands:**
- `/start connect_[code]` — links Telegram chat_id to user via code in Redis
- `/start` (no code) — sends welcome message with instructions
- `/connect [code]` — same as /start connect_[code]
- `/status` — returns connection status
- `/stop` — sets user_channels.status = 'inactive'

**On successful connect:**
1. Look up Redis key `telegram:connect:[code]` → get user_id (TTL 10 min)
2. Upsert user_channels: { user_id, channel_type: 'telegram', channel_config: { chat_id }, status: 'active' }
3. Delete Redis key
4. Send confirmation: "✅ Connected! You'll receive geopolitical alerts from Blue Beacon Research."

#### POST /v1/telegram/connect-code
Generates a connect code for the user. Auth required.

**Response 200:**
```json
{ "code": "A1B2C3", "expires_in": 600 }
```
Stores in Redis: `telegram:connect:A1B2C3` → user_id, TTL 600 seconds.

#### GET /v1/telegram/status
Returns Telegram connection status for user. Auth required.
```json
{ "connected": true, "chat_id": "123456789", "username": "@username" }
```

---

### 4.10 Users / Profile

#### PUT /v1/users/profile
Update user profile. Auth required.
**Body:** `{ "full_name": "...", "use_case": "trader" }`

#### PUT /v1/users/preferences
Update user preferences. Auth required.
**Body:** Full user_preferences object.

#### POST /v1/users/push-token
Register Expo push token for mobile notifications. Auth required.
**Body:** `{ "token": "ExponentPushToken[...]" }`
Appends to profiles.push_tokens array.

---

### 4.11 Economic Calendar (FUTURE)

#### GET /v1/calendar
Returns economic events. Auth required.
**Query:** `?period=today|week|month`
**Response:** Array of economic_events ordered by event_date.

---

## 5. WEBHOOK DELIVERY RETRY LOGIC

When delivering to user webhook endpoints:
1. First attempt at signal classification time
2. If status_code != 2xx: retry after 5 min (attempt 2)
3. If still failing: retry after 30 min (attempt 3)
4. If still failing: mark webhook as failed, notify user via email
5. Record all attempts in webhook_deliveries table

---

## 6. NEXT.JS API ROUTES (apps/web)

These are Next.js API routes, not the Fastify backend. They act as a thin proxy/BFF (Backend For Frontend) that adds the user's Supabase JWT and calls the Fastify backend.

```
apps/web/app/api/
├── signals/route.ts          → reads Supabase directly (NOT a Fastify proxy — corrected
│                                2026-09-20; own filters/search/sort, same as [id] below).
│                                2026-09-26: default `sort=severity` fixed to genuinely
│                                order severity-first (`severity desc, created_at desc`)
│                                — was recency-first (`event_date desc, severity desc,
│                                created_at desc`) despite its own inline comment; see
│                                `docs/brain/05_API.md` for the full note.
│                                2026-09-29: `mode=archive` opt-in for `/archive`
│                                (no severity/recency floor; `from`/`to`; keyset
│                                on event_date). Feed callers unchanged.
├── signals/[id]/route.ts     → event-detail payload (reads Supabase directly). 2026-09-25:
│                                `sources` now ordered oldest-first with `domain` (Timeline
│                                tab); new `relatedEvents[]` (same country + overlapping
│                                commodity, placeholder 7-day window anchored to this
│                                event's own event_date, reinforcing/conflicting/mixed
│                                label) — see `docs/brain/05_API.md` for the full note.
│                                2026-10-14: `domain` is `raw_data.domain`, otherwise the
│                                lowercased URL hostname with a leading `www.` removed.
├── signals/[id]/chat/route.ts → #111 BFF: GET+POST, forwards the caller's Supabase
│                                session as Bearer to Fastify `/v1/signals/:id/chat`
│                                (same auth-forwarding pattern as telegram/connect-code).
│                                2026-12-12 (TASK NODATA-CONF-F1 Part 3): exports
│                                `isSignalChatAvailable()` (`Boolean(process.env.API_URL)`).
│                                When false: GET/POST return `404 { "available": false }`
│                                (no error-level log, was a logged 500 config_error), and
│                                the event page's server component (`EventDetailRest.tsx`)
│                                uses the same check to decide whether `SignalChatPanel`
│                                renders at all — see `docs/brain/05_API.md` §"GET/POST
│                                /api/signals/:id/chat".
├── market-impact/route.ts    → #227 calendar integration (2026-09-27): GET ?assets=A,B,C,
│                                asset-level magnitude/time-horizon/checkpoints, reusing
│                                signals/[id]/route.ts's exact query (shared
│                                lib/signal-outcomes-server.ts) and pure functions — see
│                                `docs/brain/05_API.md`
├── calendar/values/route.ts  → GET (2026-10-27), latest official figures for the calendar
│                                page from public.economic_event_values, same auth/caching
│                                as cot/route.ts, {values:[]} when the table is missing —
│                                see `docs/brain/05_API.md`
├── signals/attribution/route.ts → chart attribution (added 2026-09-26, revised
│                                2026-09-27, revised again 2026-11-30 TASK W8 Part 1):
│                                reads Supabase directly. GET ?asset&timestamp&direction
│                                → up to 2 results (was 10), direct-asset-match only (the
│                                same-region widening was removed), sorted closest-in-
│                                time-first with near-duplicate titles collapsed. New:
│                                a timestamp before BBR's first-ever stored signal
│                                returns { results: [], noRecordBefore } and skips the
│                                Phase 2 backfill below. Phase 1: DB-only, no external
│                                news, no LLM call. 2026-09-28 (Phase 2): on a zero-
│                                result DB-first lookup (and not a no-record case), still
│                                forwards to Fastify `GET /v1/signals/attribution-backfill`
│                                (below) as Bearer, same pattern as signals/[id]/chat/route.ts.
│                                See `docs/brain/05_API.md`.
├── search/assist/route.ts    → Cmd+K assist BFF: POST, Bearer to Fastify `/v1/search/assist`
├── events/stream/route.ts    → SSE handler (polls Supabase directly)
├── prices/route.ts           → proxies GET /v1/prices
├── alerts/route.ts           → proxies /v1/alerts/*
├── watchlist/route.ts        → proxies /v1/watchlist
├── backtesting/route.ts      → proxies POST /v1/backtesting
├── stripe/
│   ├── webhook/route.ts      → Stripe webhook handler (STUBBED)
│   ├── checkout/route.ts     → Creates Stripe checkout session (STUBBED)
│   ├── create-customer/route.ts → Creates Stripe customer (STUBBED)
│   └── portal/route.ts      → Creates Stripe portal session (STUBBED)
├── telegram/
│   └── connect-code/route.ts → Proxies POST /v1/telegram/connect-code
├── discord/
│   └── test/route.ts → Authenticated one-off Discord webhook ping
│                          (`{ webhookUrl }` → `{ ok: true }` / `{ ok: false, error }`).
│                          Server-side fetch only; URL must be a Discord webhook host.
├── feedback/route.ts     → #155 authenticated POST. Body `{ message, email?, pageContext? }`
│                              writes `feedback_submissions` (RLS own-row insert). `{ ok: true }`.
│                              401 if signed out. Not live chat. Not Resend.
├── auth/
│   ├── register-session/route.ts → fresh task, no ticket number, 2026-09-27. Authenticated
│   │                          POST called after password login (the Google OAuth equivalent
│   │                          is auth/callback/route.ts's own recordSessionBookkeeping, now
│   │                          deferred via next/server's after() — 2026-11-09). Session-cap
│   │                          bookkeeping: decodes the JWT's session_id claim, derives a
│   │                          device_label from User-Agent, deletes user_sessions rows
│   │                          >30 days stale, evicts the single oldest row if already at
│   │                          MAX_SESSIONS_PER_USER (2), inserts the new row. Row-only
│   │                          eviction — cannot force-revoke the evicted JWT (Supabase's
│   │                          documented lazy-enforcement lag, up to its ~1h access-token
│   │                          lifetime). **user_sessions migration not yet applied to the
│   │                          live DB** — see `docs/brain/16_MIGRATION_CHECKLIST.md`.
│   └── callback/route.ts → 2026-11-09. Exchanges the OAuth code, reads onboarding status,
│                              redirects; signup_completed tracking and the session
│                              bookkeeping above run after the redirect via after(), not
│                              inline. A missing code or a failed exchange both redirect to
│                              /login?error=signin_failed (a short code, never the vendor
│                              error message) — login/page.tsx shows "Sign-in did not
│                              complete. Please try again."
├── subscribe/
│   ├── route.ts              → public POST, no auth. Newsletter sign-up: validates, inserts a
│   │                              `pending` `newsletter_subscribers` row, sends a confirmation
│   │                              mail (Resend). No mail sent → row deleted, 503. Existing
│   │                              email → same 200 `{ ok: true }` either way (no enumeration).
│   │                              4th attempt for one email in 24h → 429.
│   └── confirm/route.ts      → public GET `?t=`, clicked from the confirmation mail. Redirects
│                                  to `/subscribe/confirmed` (or `?state=invalid` on a bad/used
│                                  token). Fresh task, no ticket number, 2026-11-03.
├── unsubscribe/route.ts      → public GET `?t=` redirects to the `/unsubscribe` page; POST
│                                  (the page's button, and a mail client's RFC 8058 one-click
│                                  List-Unsubscribe-Post) sets the row `unsubscribed`. Always
│                                  `{ ok: true, message }`, known token or not. Fresh task, no
│                                  ticket number, 2026-11-03.
└── leads/route.ts            → public POST, no auth. Walkthrough / professional-access request
                                   from `/walkthrough`. Validates, inserts `lead_requests`,
                                   emails `LEADS_NOTIFY_EMAIL` if set (never blocks the 200 on a
                                   notify failure). 4th attempt for one work email in 24h → 429.
                                   Fresh task, no ticket number, 2026-11-03.
```
