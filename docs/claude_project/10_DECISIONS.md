# 10_DECISIONS.md — Architectural & Product Decision Log

> **📍 Doc status — current as of 2026-09-26 for standing rules.** Latest ADRs through D37 / ADR 033. Day-to-day: `docs/brain/LIVE_TODO.md`. The external session TODO is not in this repo.

**Classification: Internal — CTO Level**
**Format: Decision → Context → Options considered → Choice → Rationale → Trade-offs**

---

## A watchdog may auto-restart the Supabase project, off by default (2026-11-17)

### Context

From 2026-11-14 to 2026-11-16 the database was unreachable roughly 36 of 47 hours on the free Supabase plan, and nothing recovered it automatically — the existing "database not reachable" email only notifies, it never acts.

### Decision

After 6 consecutive failed probes, the backend may call the Supabase Management API's project-restart endpoint, guarded by an explicit opt-in env var, an access token, a 3-hour cooldown, and a cap of 3 attempts per UTC day. Admins get one email either way. Neither env var is set anywhere today — the feature is inert until a founder opts in. The access token is never logged, returned, or emailed.

### Rationale

6 checks, a 3-hour cooldown, and 3 restarts a day are engineering choices with no outside source, meant to keep an unattended restart rare and bounded. Shipping it strictly opt-in means zero production behavior change until a founder deliberately turns it on. Full detail: `docs/brain/10_DECISIONS.md`.

---

## Public accuracy page shows each stored horizon (2026-11-07)

### Context

The accuracy endpoint previously aggregated only the 48-hour rows. The stored table also has 1-hour, 4-hour, and 24-hour rows. One unnamed hit rate hid that shorter waits score worse.

### Decision

`GET /v1/accuracy` still shows 1 hour, 4 hours, 24 hours, and 48 hours separately, with up/down counted separately and volatile/neutral calls out of the hit rate — that part of this decision is unchanged in the backend. **Superseded for the page itself (2026-11-15, TASK NQ-2 Part 1):** the public `/accuracy` page no longer reads this endpoint or shows any horizon, by-asset, hit-rate, or baseline figure at all — see "No performance percentage on the public surface" below.

### Rationale

The founder confirmed this on 2026-11-07. The longer wait has the higher hit rate, and short horizons are weak. Publishing only the 48-hour figure made the record look stronger than the shorter checks.

---

## No performance percentage on the public surface (2026-11-15)

### Context

The public `/accuracy` page (and the homepage section pointing to it) printed horizon tables, by-asset tables, and a "Market rose (baseline)" comparison — real, sourced numbers, but still a performance claim on a public page without a published sample/period/threshold/baseline standard stated alongside it.

### Decision

The public `/accuracy` page shows no percentage, hit rate, track record, or baseline figure. It states what BBR records on every item (source+link, source-published time, BBR-fetched time, BBR-flagged time) and the standard BBR requires before publishing any performance statistic (sample, period, thresholds, and baseline stated; a pre-declared test beating the plain baseline). It links to `/how-it-works` for method and `/corrections` for the errors log. The homepage nav/footer label for this link reads "Method", not "Accuracy"; the homepage section heading is "Check how every item is built". `GET /v1/accuracy` and `apps/backend/src/routes/accuracy.routes.ts` are untouched — this is a page-display decision, not a data-removal one.

### Rationale

TASK NQ-2 (2026-11-15): the public surface should show no performance percentage and no claim the site does not back, and should show how every item is built, until a published performance statistic can carry its own stated sample/period/threshold/baseline standard next to it.

---

## Outages reach the founder by email, not readers by banner (2026-10-16)

### Context

Collection can stall while the daily cap is still open, and spend can approach that cap, without a founder email. Public pages had previously described a closed cap as a pause.

### Decision

Outages and budget warnings go to the founder by email. Readers are not shown a banner for them. Collection silent for 90 minutes while the cap is open, and spend at or above 80% of the daily cap while it is still open, each send one email per UTC day. 90 minutes and 80% are engineering choices with no source.

### Rationale

The founder decided this on 2026-10-16. Collection health and the daily cap are internal. Readers are not shown a banner for them.

---

## Public pages do not show the collection schedule (2026-10-16)

### Context

Homepage, about, dashboard, map, alerts, and help named a collector interval, a last fetch, or a pause. Readers far from the product read that as the platform being off.

### Decision

Public pages do not show the collection schedule, a last-fetched time, or a paused notice. Outages and budget pauses are handled by monitoring and email. The event page still shows when the story was reported, when it was fetched, when it was flagged, and the delay.

### Rationale

The founder decided this on 2026-10-16. A reader should see a platform that is on and fetching. The earlier same-day note that the dashboard should show the newest stored article time is replaced by this rule.

---

## Public pages and a closed daily cap (2026-10-16)

### Context

A closed daily cap stopped new collection. The public status page then reported a partial disruption, and the dashboard said collection was paused until the next UTC day.

### Decision

Public pages do not describe a closed daily cap as a pause, a disruption, or a wait until the next UTC day. While the cap is open, a stale collector still shows as degraded.

### Rationale

The founder decided this on 2026-10-16. The cap is an internal limit. Readers should see the live checks and the newest stored article time.

---

Next free ADR number: 050. Next free decision number: D54.

## D1: Monorepo vs Polyrepo

**Decision:** Turborepo monorepo (pnpm workspaces)

**Context:** Three apps needed: web (Next.js), backend (Fastify), mobile (Expo). Common types and constants shared between all three.

**Options considered:**
- A) Separate git repos for each app
- B) Monorepo with Lerna
- C) Monorepo with Turborepo + pnpm
- D) Monorepo with Nx

**Choice:** C — Turborepo + pnpm

**Rationale:**
- Shared TypeScript types prevent API/frontend contract drift (biggest risk in a 3-app system)
- Single git push deploys everything
- Turborepo incremental builds: only rebuilds what changed — fast CI
- pnpm workspaces: efficient package deduplication
- Turborepo has better DX than Nx for this project size
- Lerna is mostly deprecated in favor of Turborepo

**Trade-offs:**
- Single large repo can be slower to clone
- Railway needs Root Directory setting (this was missed and caused the backend to never deploy)
- All env vars must be configured per-app even in monorepo

---

## D2: Frontend Framework

**Decision:** Next.js 16 with App Router

**Context:** Need SSR for landing page SEO, client-side interactivity for dashboard, server-side auth for security.

**Options considered:**
- A) Next.js with Pages Router (older pattern)
- B) Next.js with App Router (React 18 server components)
- C) Remix
- D) SvelteKit
- E) Pure React SPA (Vite)

**Choice:** B — Next.js App Router

**Rationale:**
- Server Components for landing page SEO (signal preview rendered server-side)
- Cookie-based auth via @supabase/ssr works perfectly with App Router middleware
- Route groups allow shared layouts without shared auth: (auth) group vs (dashboard) group
- Vercel deployment is trivially simple for Next.js
- App Router's loading.tsx and error.tsx are exactly what's needed for dashboard UX
- The market standard — easier to hire for

**Trade-offs:**
- App Router is newer; more gotchas around client/server boundaries
- "use client" discipline required — easy to accidentally put server code in client component
- Slightly more complex than Pages Router for newcomers

---

## D3: Backend Framework

**Decision:** Fastify 4 over Express

**Context:** Need a Node.js HTTP server for the API. Workers also live in the same codebase.

**Options considered:**
- A) Express.js (most common)
- B) Fastify (high performance)
- C) Hono (ultra-lightweight)
- D) NestJS (opinionated, full-featured)
- E) Elysia (Bun runtime)

**Choice:** B — Fastify

**Rationale:**
- 2–3× faster than Express for JSON serialization (important for signal feed endpoint)
- Built-in schema validation via JSON Schema (reduces boilerplate)
- @fastify/swagger for auto-generated OpenAPI docs at /docs
  > ⚠️ UPDATED 2026-09-20 — choosing Fastify+swagger still stands. **Serving** `/docs` in production does not: as of 2026-09-19 Swagger UI registers only when `NODE_ENV` is `development` or `test`. Live production had been an unauthenticated OpenAPI dump. Not a public developer portal. Global rate limit in code is in-memory 60/min, not the Redis-backed figure implied below.
- @fastify/rate-limit is mature and Redis-backed
- Plugin architecture is clean and testable
- No need for NestJS complexity at this stage

**Trade-offs:**
- Less community knowledge than Express (harder to find Stack Overflow answers)
- Plugin ecosystem smaller than Express
- Schema validation is verbose but necessary

---

## D4: Database

**Decision:** Supabase (PostgreSQL 15 + PostGIS)

**Context:** Need a relational database with real-time capabilities, auth, and low operational overhead.

**Options considered:**
- A) Supabase (hosted Postgres + Auth + RLS + PostGIS)
- B) PlanetScale (MySQL, serverless)
- C) Neon (serverless Postgres)
- D) MongoDB Atlas (document database)
- E) Self-hosted Postgres on Railway

**Choice:** A — Supabase

**Rationale:**
- PostGIS extension: chokepoint proximity calculation (Haversine distance) requires geospatial queries
- Built-in Auth: no need to build auth from scratch — Supabase handles JWT, OAuth, email verification, password reset
- RLS policies: row-level security means no accidental data leaks between users
- Real-time subscriptions: SSE alternative would be Supabase Realtime (not used, but available)
- Free tier is generous for development
- Supabase dashboard is excellent for SQL migrations and data inspection
- @supabase/ssr works perfectly with Next.js App Router

**Trade-offs:**
- Vendor lock-in to Supabase ecosystem
- Free tier limitations (500MB database, 2GB bandwidth) — upgrade to Pro at scale
- RLS adds query complexity in some cases

---

## D5: Queue System

**Decision:** BullMQ + Upstash Redis

**Context:** The AI classification pipeline needs async job processing. GDELT delivers events faster than Claude can process them synchronously.

**Options considered:**
- A) BullMQ with Railway Redis (self-managed)
- B) BullMQ with Upstash Redis (managed, REST API)
- C) pg-boss (Postgres-based queue — already have Supabase)
- D) Inngest (managed event system)
- E) Simple cron with Supabase polling (no queue)

**Choice:** B — BullMQ + Upstash Redis

**Rationale:**
- BullMQ is the most mature Node.js queue library with concurrency, retry, priority
- Upstash Redis: serverless Redis compatible with BullMQ, free tier, no server to manage
- Decouples collection from classification — GDELT runs every 15 min, AI classification can process at its own rate
  - Updated 2026-10-07: news ingestion now runs every 30 minutes (INGESTION_INTERVAL_CRON)
- Priority queuing: severity 10 events jump the queue and get classified first
- Retry logic: if Claude fails or rate-limits, job retries automatically
- Dead letter queue: failed jobs visible for debugging

**Why not pg-boss:**
- Postgres-based queues add load to the database during high-volume event ingestion
- BullMQ's monitoring (Bull Dashboard) is better

**Why not Inngest:**
- Additional vendor dependency
- BullMQ is sufficient for current scale

**Trade-offs:**
- Redis is an additional service to manage/pay for
- Upstash free tier has 10K commands/day limit — may need upgrade at scale

---

## D6: AI Model Selection

**Decision:** Anthropic Claude 3.5 (Haiku for classification, Sonnet for analysis)

**Context:** Need AI for: (1) classifying events into structured JSON (severity, commodity impacts, confidence), and (2) generating full intelligence briefings (5-8 paragraph analysis).

**Options considered:**
- A) Claude 3.5 Haiku + Claude 3.5 Sonnet (Anthropic)
- B) Gemini Flash-Lite + Gemini Flash (Google — free tiers)
- C) Groq Llama 3.3 70B (ultra-fast inference, generous free tier)
- D) GPT-4o mini + GPT-4o (OpenAI)
- E) Hybrid: Gemini Flash-Lite for classification, Claude Sonnet for briefings

**Choice:** A — Claude 3.5 (current production)

**Alternatives discussed for cost reduction:**
- Gemini Flash-Lite: 1,000 req/day free → classification only
- Groq Llama 3.3 70B: 14,400 req/day free → fallback
- Target: $0 AI cost using Gemini + Groq

**Current production:** Uses Claude 3.5 Haiku (classification) + Claude 3.5 Sonnet (briefings). Cost not monitored. Estimated $15-30/month at current low volume, but risks $400/month without pre-filter at scale.
> ⚠️ UPDATED 2026-08-19 — this decision (Claude as the model choice) still stands, but "current production" is no longer accurate as written: Anthropic API credit has been exhausted for some time, so a heuristic keyword-based fallback classifier is what's actually running in production today, not live Claude calls. Signals still generate; they lack Claude's classification/briefing quality until credit is restored.

**Rationale for Claude:**
- Best-in-class instruction following for structured JSON output
- Claude 3.5 Sonnet produces the most coherent intelligence briefing prose
- Anthropic's API is reliable with good rate limits
- The geopolitical analysis quality is noticeably better than GPT-4o mini or Groq

**Why Gemini/Groq are valid alternatives:**
- Gemini Flash-Lite is free for 1,000 req/day — sufficient for classification at current volume
- Groq is the fastest inference available (sub-100ms) — good for real-time feel
- Cost is $0 on free tiers vs ~$30/month for Claude

**Decision pending:** Switch classification to Gemini Flash-Lite, keep Sonnet only for severity≥7 full briefings. Implement daily spend cap.

**Trade-offs:**
- Claude is more expensive but produces better output quality
- Gemini/Groq free tiers have daily limits that could be exhausted during major events
- OpenAI was rejected: no meaningful quality advantage over Claude for this use case at higher cost

---

## D7: Real-time Delivery Method (SSE vs WebSocket)

**Decision:** Server-Sent Events (SSE)

**Context:** Dashboard needs live signal updates without polling.

**Options considered:**
- A) WebSockets (bidirectional)
- B) Server-Sent Events (unidirectional server→client)
- C) Polling (client requests every N seconds)
- D) Supabase Realtime subscriptions

**Choice:** B — SSE

**Rationale:**
- Unidirectional: server pushes signals to clients — no client→server messages needed
- Works with Vercel serverless (WebSockets require persistent connection, problematic on Vercel)
- Simpler than WebSockets: no upgrade handshake, no socket management
- Built-in reconnection in browsers (EventSource auto-reconnects)
- HTTP/2 supports many concurrent SSE connections efficiently

**Why not Supabase Realtime:**
- Would expose database schema/RLS logic to frontend directly
- Less control over what data is sent and to whom
- Harder to implement plan-based delays (free tier 4-hour delay)

**Trade-offs:**
- SSE is one-way: cannot receive client messages (not needed here)
- At scale (10K+ users): polling DB every 60s = 10K queries/min → must switch to Redis pub/sub fan-out
- Vercel edge functions time out after 30 seconds: implemented 5-minute max connection + client reconnect

---

## D8: Commodity Price Source

**Decision (initial):** Alpha Vantage API
**Decision (current, pending implementation):** Yahoo Finance (yahoo-finance2 npm package)

**Context:** Need real-time commodity prices for watchlist, signal cards, and price ticker.

**Why Alpha Vantage was chosen initially:**
- Well-known, documented, reliable
- Provides commodity futures data (CL=F, BZ=F, GC=F etc.)
- Free tier available

**Why Alpha Vantage was rejected:**
- Free tier: 25 requests/day total
- 8 symbols × 96 runs/day needed = 768 requests/day
- Quota exhausted in the first 45 minutes of every day
- Paid tier: $50/month — too expensive for current stage

**Why Yahoo Finance chosen as replacement:**
- Completely free with no API key required
- Unlimited requests (scraped via unofficial yfinance pattern)
- Same symbol format (CL=F, BZ=F, GC=F)
- yahoo-finance2 npm package is well-maintained with TypeScript support
- Risk: unofficial API, could break without warning (mitigated by Redis cache + fallback prices)

---

## D9: Deployment Platform

**Decision:** Vercel (web) + Railway (backend + workers)

**Context:** Need to host Next.js web app and Node.js Fastify backend separately.

**Options considered:**
- Web: Vercel, AWS Amplify, Netlify, Railway, Render
- Backend: Railway, Render, Fly.io, AWS ECS, Heroku, DigitalOcean App Platform

**Choices:**
- Web → Vercel: trivially simple Next.js deployment, global CDN, serverless functions, free tier
- Backend → Railway: simple GitHub-connected deployment, supports two separate services, good DX

**Why not Render:**
- Free tier spins down after inactivity (workers cannot sleep — they run on crons)
- Railway keeps services always-on on paid plan

**Why not Fly.io:**
- More configuration required (fly.toml, Dockerfile)
- Railway's GitHub integration is simpler for this stage

**Why not AWS:**
- Too much infrastructure overhead for a single-founder stage
- Cost unpredictability

**Trade-offs:**
- Railway free tier: credits exhaust, needs billing ($5/month hobby plan)
- Railway monorepo: requires Root Directory setting per service — this was missed and caused backend to never deploy
- Vercel serverless: SSE max 30s timeout (mitigated by 5-min connection limit + reconnect)

---

## D10: Authentication Provider

**Decision:** Supabase Auth

**Context:** Need email/password + OAuth login with session management.

**Options considered:**
- A) Supabase Auth (built into Supabase)
- B) Auth0
- C) Clerk
- D) NextAuth / Auth.js
- E) Custom JWT (build from scratch)

**Choice:** A — Supabase Auth

**Rationale:**
- Already using Supabase for database — no additional vendor
- @supabase/ssr library handles cookie-based sessions perfectly for Next.js App Router
- Built-in email verification, password reset, OAuth providers
- Free tier: 50,000 monthly active users
- DB trigger on auth.users INSERT auto-creates profiles row

**Why not Clerk:**
- Additional monthly cost ($25+/month for production features)
- Another vendor dependency when Supabase covers the need

**Why not NextAuth:**
- More configuration for OAuth providers
- Session management more complex with App Router
- Supabase integration requires more glue code

**Trade-offs:**
- Supabase Auth is tied to Supabase — migrating auth = migrating database
- OAuth callback URL must be Supabase URL (/auth/v1/callback) not the app URL

---

## D11: Marketing Positioning (Research Firm vs AI Tool)

**Decision:** Position as "AI-powered research firm" not "AI tool"

**Context:** Early positioning described BBR as "an AI tool." Users immediately think "just another ChatGPT wrapper."

**The pivot:** After competitor research and user feedback analysis, the positioning changed to: "Blue Beacon Research — AI-powered with a team of researchers continuously analyzing the severity of news and its implications on trades."

**Why this works:**
- Bloomberg, Stratfor, Palantir are all research firms — that's the category users trust
- "AI tool" signals: cheap, generic, commodity
- "Research firm" signals: expert, trusted, exclusive, expensive
- The product IS an AI tool but shouldn't be framed that way — the research framing is more accurate to the value delivered
- Framing as research firm justifies the premium pricing

**What this means for copy:**
- Never say "our AI" in the product — say "our research team" or "our intelligence analysts"
- Signal cards are "intelligence briefings" not "AI outputs"
- The dashboard is an "intelligence terminal" not an "AI dashboard"
- Severity classification is done by "our research engine" not "GPT"

---

## D12: India-specific vs Global

**Decision:** Global product, not India-specific

**Context:** Original idea was targeted at Indian commodity traders (MCX, NSE) as a specific initial market.

**Why India-specific was rejected:**
- India has a large retail commodity-trader base — sizeable TAM (the "2.5M+" figure once cited here was not independently sourced; see D16)
- BUT: global positioning is more prestigious and credible for a geopolitical intelligence platform
- Geopolitical intelligence is inherently global — restricting to India makes the product feel parochial
- Competitors (Bloomberg, Stratfor) are global — being "the Bloomberg for India" is weaker positioning than "the affordable Bloomberg for the world"
- BBR's data sources (GDELT, ACLED) are global — artificially restricting to India wastes the data pipeline
- Investors (future) respond better to global TAM

**What was preserved:**
- India remains a strong go-to-market focus (large retail trader community, WhatsApp-native)
- WhatsApp alerts (India-specific channel) deferred to V2
- India-relevant events (India-Pakistan conflict, RBI decisions, monsoon crop impact) are naturally covered by the global platform

---

## D13: Stripe Billing — When to Implement

**Decision:** Stub Stripe completely until first person asks to pay

**Context:** Should Stripe be fully implemented before launch or after?

**Rationale for stubbing:**
- Implementing Stripe takes 3 full days (products, checkout, webhooks, portal, upgrade/downgrade flows)
- During early testing, no one is paying — Stripe adds complexity with zero revenue benefit
- All users hardcoded to 'pro' via SQL: `UPDATE profiles SET plan_tier = 'pro'`
- Risk: if Stripe is built but untested, a broken checkout flow loses paying customers at the critical moment
- Better approach: stub completely → get product working → implement Stripe only when first paying customer appears

**How to implement Stripe when ready:**
1. Create products/prices in Stripe dashboard
2. Implement /api/stripe/checkout route (creates checkout session)
3. Implement /api/stripe/webhook route (handles subscription events)
4. Implement /api/stripe/portal route (customer self-service)
5. Remove SQL hardcode, test full upgrade flow
6. Add plan enforcement middleware (currently exists but plan = 'pro' for everyone)

---

## D14: WorldMonitor Competitor Strategy

**Decision:** Don't compete on breadth — compete on depth and personalization

**Context:** WorldMonitor is free, open source, has 59K GitHub stars, and is adding paid Pro features. Initial instinct was to add more data layers to BBR to match.

**Why competing on breadth was rejected:**
- WorldMonitor has 2M users and a massive open-source community — we cannot win a data breadth war
- Adding 500 RSS feeds and 21-language support doesn't differentiate BBR
- It makes the product more complex, hurting BBR's core value proposition (simplicity)

**The chosen differentiation:**
1. Personalized alerts (WorldMonitor Pro has digest alerts but not per-rule personalization)
2. Commodity-specific backtesting (WorldMonitor has zero backtesting)
3. Trader-first framing (WorldMonitor is analyst-first, data-first)
4. Economic calendar integrated with signal generation (WorldMonitor doesn't generate signals from calendar events)
5. Self-serve in 5 minutes (WorldMonitor Pro setup is complex)

**What this means for product decisions:**
- Every feature added must serve the "personalized commodity trading intelligence" use case
- Never add features that WorldMonitor already does well (raw feed breadth, country risk scores, webcams)
- BBR's moat is: geopolitical event → specific commodity impact → personalized alert → before markets open

**Clarification (2026-10-10):** This bans a race for the longest asset list. It does not ban adding assets inside our domain when users need them and coverage-state evidence exists.

---

## D15: Validation-Before-Build Discipline

**Decision:** No further engineering phase beyond current in-flight work starts without a real-world validation checkpoint first — real user interviews, a real (even manual) paywall test, and/or a distribution test in a community the target user already lives in.

**Context:** Desk research (competitor analysis, market sizing, persona modelling) had accumulated faster than any real-world contact with the people the product is for. The unsourced-TAM-figure incident (see D16) is a concrete example of what goes uncaught without it.

**Rationale:**
- Cost asymmetry: a validation checkpoint costs days; a wrong build bet costs weeks.
- Desk research informs *what* to test — it does not substitute for testing.
- Applies to *new* phases, not to finishing work already underway.

**Cross-tree mapping:** Recorded as **ADR 011** in `docs/brain/10_DECISIONS.md`.

---

## D16: No Unsourced Precision in Market-Sizing or User-Population Claims

**Decision:** No market-sizing or user-population number is used in external-facing material unless it traces to a named, checkable source, or is presented as an explicit range with the uncertainty stated. Where no real number exists, say so rather than estimating a precise-looking one.

**Context:** `00_PROJECT.md` and `02_BUSINESS.md` carried per-segment buyer-population figures ("2.5M+ active retail derivatives traders", "800K import/export SMBs", "50K quant/algo builders") and TAM figures derived from them. Independent research (2026-08-30) could not trace three of the four to any named, checkable source. The figures were removed — not replaced with a new estimate — in the pass that recorded this decision.

**Rationale:**
- Presenting fabricated precision to an investor is a worse outcome than admitting the number isn't known.
- Low-effort, fixable discipline — the cost is a sentence of honesty, not a research programme.
- Consistent with the standing "never fabricate data in the UI" rule, extended to strategy docs.

**Cross-tree mapping:** Recorded as **ADR 012** in `docs/brain/10_DECISIONS.md`.

---

## D17: Forex/Equity Asset-Class Expansion — Evaluation Status, Not Commitment

**Decision:** Forex and equity swing/day-trader expansion is a scoped, prompt-ready, evaluation-stage initiative — **not an approved roadmap commitment**. It is gated behind the D15 validation checkpoint (real conversations with real forex/equity traders specifically) before any schema or product work begins. Crypto expansion is not being reconsidered (remains out of scope per `09_BACKLOG.md`).

**Context:** Extending BBR's signal schema and product surface to forex/equity traders has been discussed as a way to widen the addressable market; the schema extension is architecturally cheap if bundled with already-planned personalization work.

**Rationale:**
- Cheap to build if bundled with planned personalization work, but not validated enough to build blind.
- Keeping it explicitly "evaluation-stage" prevents it drifting into roadmap docs as a commitment.

**Superseded in practice by ADR 034 (no equities).**

**Cross-tree mapping:** Recorded as **ADR 013** in `docs/brain/10_DECISIONS.md`.

> ⚠️ UPDATED 2026-09-07 — Forex gate **SOFTENED: forex only, not equity**, on desk research (Perplexity/Grok transcripts + an independently-verified live ForexFactory thread), not customer interviews. Forex schema/product work (#87) may proceed; equity stays evaluation-stage and gated.
> ⚠️ UPDATED 2026-09-09 — #87 forex taxonomy partially shipped & verified: **phase 1** (schema `signals.currency_pair_impacts` + classifier + forex price sync, `a15e2fd`), **phase 1B** (live signal-creation paths, `abb2004`), **phase 2** (`user_preferences.forex_pairs` → onboarding + `/api/signals?personalized=true` + `/watchlist`, `55df380`). Phase 3 (alerts/dispatcher/digest forex matching) not started. Equity unchanged. Detail: `docs/brain/14_CHANGELOG.md` v0.36.0–v0.36.2, `docs/claude_project/14_CHANGELOG.md` PHASE 9.

---

## D18: No Features Requiring Government Permission or Difficult Third-Party Platform Approval

**Decision:** BBR does not build features that require government permission or a difficult third-party platform approval process (Meta Business Verification, Google sensitive-scope OAuth, TikTok/Pinterest API audits, etc.). BBR is a global company deliberately avoiding regulatory/legal entanglement. Additionally: BBR never collects or stores payment information directly — only through a hosted processor (Stripe Checkout / Payment Links); and BBR never gives financial or trading advice. Confirmed 2026-09-07.

**Context:** Several proposed channels/features (WhatsApp alerts, the Social Auto-Poster spec) put a third party's slow, opaque approval queue — Meta Business Verification (1–2+ week turnaround, sometimes stuck for weeks with no response), TikTok Content Posting API audits, Pinterest Standard Access — on BBR's critical path, with their own rejection/restriction risks.

**Direct consequence — #85 (WhatsApp alert channel) is KILLED, not paused:** #85 required Meta Business Verification, exactly the gate this decision rules out. It is killed, not deferred. Full planning/cost/risk context is preserved in `docs/brain/LIVE_TODO.md` so it can be resumed later without re-researching. Independently, WhatsApp was already the weakest-evidenced of BBR's three candidate notification channels for its Western-trader-weighted audience (Telegram/Discord dominate; WhatsApp's edge only showed in India-specific data, and BBR is not pursuing India as a distinct go-to-market) — a lower-confidence bet that also fails the new gate. The Social Auto-Poster spec (docs 34–37) and #93 (richfeed) fall under the same policy and are not picked up by BBR going forward; richfeed is separately confirmed as the founder's own India-focused project, outside BBR engineering scope.

**Rationale:**
- Keeps a third party's queue and legal-review posture off BBR's critical path.
- Avoids the accidental-restriction / audit-rejection risk classes entirely.
- Consistent with the standing "no buy/sell recommendations" and global-positioning rules.

**Cross-tree mapping:** Recorded as **ADR 014** in `docs/brain/10_DECISIONS.md`.

---

## D19: "Established Research Company" Positioning — Never Reveal Data-History Recency

**Decision:** Product copy, UI, and methodology/about pages must never state or imply how
recently BBR's real data history began. This does not relax D16 (no unsourced precision) or
the "build before you claim it" rule already applied to #128 — any specific, checkable claim
still has to be real and built first. This decision only governs framing of company/data age.

**Context:** BBR's real signal history is young relative to institutional competitors (Kpler,
GeoQuant, Predata) who compete partly on tenure/track record. The founder wants BBR to present
as an established research company everywhere, without volunteering how new the real data
history is.

**Rationale:**
- BBR's actual product quality doesn't require volunteering an unforced young-company detail.
- Same logic as the existing global-positioning rule, applied to company age not geography.
- Bounded explicitly so it cannot be used to justify an untrue functional claim.

**Cross-tree mapping:** Recorded as **ADR 015** in `docs/brain/10_DECISIONS.md`.

---

## D20: Heuristic Classifier Severity Hard-Capped at 6

**Decision:** `ClaudeService.heuristicClassify()`'s severity output is hard-capped at 6 —
severity 7/8/9 can now only come from a real, successful Claude classification. A new
`signals.classification_method` column (`claude`|`heuristic`) records which path produced
each row going forward; historical rows get a separate, clearly-marked best-effort
`classification_method_inferred` backfill, not an authoritative reclassification.

**Context:** Direct production investigation 2026-09-12 found the heuristic keyword-fallback
classifier assigning severity 8/9 on bare keyword matches with no relevance judgment — real
examples: an Oregon military-radar-site permitting story scored 8 on the word "military"; a
personal Navy memoir scored 9 on the word "war". Both confirmed heuristic (not Claude) via
their confidence value matching the heuristic formula's output set exactly. Low Anthropic
credit (already an open item) means this path currently covers meaningful live traffic.

**Rationale:**
- A keyword hit alone is not evidence of a real high-severity event — this is the predictable
  failure mode of a keyword-only classifier, not a rare edge case.
- Does not reverse D-level acceptance of the heuristic fallback existing at all (see ADR 005
  in `docs/brain/10_DECISIONS.md`) — only bounds its ceiling so it can't produce the same
  "urgent/breaking" signal quality a real Claude read implies.
- Makes the degradation auditable (`classification_method`) instead of silent, same spirit as
  this session's other fix: Claude/Anthropic health now logged to `service_health_events`.

**Cross-tree mapping:** Recorded as **ADR 016** in `docs/brain/10_DECISIONS.md`.

---

## D21: Per-Signal Chat Is Grounded Generation + Two-Rule Prompt (#111)

**Decision:** Event-page chat (`chatAboutSignal()`) injects the already-identified signal's stored fields into the system conversation. It is **not** a retrieval/vector-search pipeline. The system prompt carries two independent hard rules: (1) the #103 buy/sell prohibition, copied verbatim from `generateAnalysis()`; (2) an explicit refusal of personalized position/portfolio questions. Do not add RAG to this chat. Do not grow it into multi-signal "has this happened before?" search.

**Context:** #111 sits on `/events/[id]`. The document is known before the first token is typed. A later reader may assume "AI chat" means embeddings + retrieval; that assumption is wrong here and would be a design regression.

**Rationale:**
- No "which document?" problem exists. Retrieval would add failure modes (wrong signal, stale index) without answering a real product question.
- Multi-signal historical comparison is a different, larger, unplanned feature. The HISTORICAL tab is a structured `signals` query, not this chat.
- Rule 1 is the same compliance discipline as #103, on a new surface. Rewrite one copy and the briefing and the chat will drift.
- Rule 2 exists because of the publishers' exclusion boundary: general/impersonal published research stays outside investment-adviser regulation; a chat that answers one user's "I hold N barrels, should I add?" is personalized advice. Refusal (not answer-then-disclaimer) keeps the product on the publisher side.

**Cross-tree mapping:** Recorded as **ADR 017** in `docs/brain/10_DECISIONS.md`. Full design: `18_AI_ENGINE.md` §3b.

---

## D22: Permanent 48h Outcome Rows, Not Live Recompute (#121)

**Decision:** Predicted-vs-actual commodity direction is computed once, 48 hours after `event_date`, stored in `signal_outcomes`, and never live-recomputed from `commodity_prices`. Headline `hit_rate` counts only `up`/`down` predictions. `volatile`/`neutral` are excluded and reported separately. Per-asset percentages require 20 scored rows. Price points more than 24h from their target timestamp are skipped, not clamped.

**Context:** #121's public `/accuracy` page needs a durable track record. `commodity_prices` retains 90 days. #53 backfilled `commodity_impacts` (the actual prerequisite). Prompt M (`1cdc95d`) found legacy pre-#87 EURUSD/USDRUB impacts clamping to a distant forex print and fabricating false 'flat' outcomes.

**Rationale:**
- A 90-day price table cannot answer "how have we done since launch" on demand; the outcome must outlive the tick.
- A fixed 48h window is comparable; "price now" mixes horizons.
- `volatile`/`neutral` have no single correct direction — blending them into hit-rate would invent accuracy.
- A percentage on a handful of rows is worse than "not enough history yet."
- Closest-row-in-the-table is not an observation near the event. The 24h guard exists because that bug shipped in a first pass (349 false flats) and had to be wiped.

**Cross-tree mapping:** Recorded as **ADR 018** in `docs/brain/10_DECISIONS.md`. Full methodology: `17_SIGNAL_ENGINE.md` §7. Related: #53 (prerequisite), #115 (severity-bunching audit this work confirmed and extended).

> ⚠️ UPDATED 2026-09-13 (#144) — the worker also writes 1h / 4h / 24h rows. The public headline and `GET /v1/accuracy` stay on 48h. Do not blend horizons. No `/accuracy` time-horizon selector unless a future prompt adds one.
>
> Updated 2026-11-07 (`1010e80`) — that prompt arrived. The public page and `GET /v1/accuracy` return 1h, 4h, 24h, and 48h separately. They are not blended. See "Public accuracy page shows each stored horizon" in this file.

---

## D23: Dual Anthropic Daily Budgets + Chat Email Allowlist (#111)

**Decision:** Two independent UTC-day Anthropic ceilings (`ANTHROPIC_DAILY_BUDGET_USD_INGESTION` and `ANTHROPIC_DAILY_BUDGET_USD_CHAT`, default $2). Chat access is a manual `CHAT_ALLOWED_EMAILS` allowlist that fails closed if unset (`403 chat_early_access_only`). Do not share one budget across ingestion and chat. Do not treat the current plan-tier gate as the cost control. Never live-test chat against Anthropic from Cursor.

**Context:** #111 is the first user-triggered Anthropic path. Ingestion cost does not scale with users; chat cost does. Today's plan-tier check is a no-op (signups hardcode `pro`).

**Rationale:**
- A shared cap lets a busy news day block chat, or chat starve classification.
- The allowlist bounds cost by exactly the emails the founder adds, until #84 billing exists.
- Raising the chat ceiling is an env var change, not a redeploy of new code.

**Cross-tree mapping:** Recorded as **ADR 019** in `docs/brain/10_DECISIONS.md`.

---

## D24: Empty/error copy — never interpolate provider strings (#138)

**Decision:** User-visible empty and error copy is a fixed, honest sentence. Never interpolate `error.message`, API `reason`, `fallbackReason`, env-var names, or PostgREST/GoTrue internals. Technical detail is `console.error` only. Say "temporarily" only when the path is actually a timeout/retry (middleware 8s Auth check). Empty ≠ error (NotificationPanel). GoTrue messages the user can act on (invalid credentials, rate limit) may stay. No buy/sell. No fabricated "restoring capacity."

**Context:** #137/#138 found raw internals in toasts, banners, settings, auth, and Next.js `apiError(..., error.message)`.

**Rationale:** A trader cannot act on Upstash, PostgREST, or `db-error`. Honest fixed copy plus a log is enough to debug.

**Cross-tree mapping:** Recorded as **ADR 020** in `docs/brain/10_DECISIONS.md`.

---

## D25: Materiality gate fail-closed — never insert a failed classify (#141)

**Decision:** After `classifyEvent()` / `heuristicClassify()`, a `materialityPass` that is not an explicit `true` is treated as `false`. All 5 live classify-then-insert sites skip the `signals` insert. `raw_events` is kept. The gate does **not** ask whether the underlying claim will turn out true.

**Context:** #139 found 63% of a 14-day window sitting at severity 1–4 with empty impacts / "no market impact" summaries because classification had no reject step.

**Rationale:** Severity and "should this be a signal" are different questions. Fail-closed so a malformed/missing field cannot sneak a junk row onto the desk.

**Cross-tree mapping:** Recorded as **ADR 021** in `docs/brain/10_DECISIONS.md`.

---

## D26: Media-impact watchlist is sourced-only (#142)

**Decision:** `public.media_impact_watchlist` is the only communicators list `classifyEvent()` uses. Seed only sourced rows. Do not add Michael Saylor, Cathie Wood, or any unsourced name. Elon Musk `markets` stays empty because BTC is not on BBR's allowlist. Unsourced `mediaImpactEntity` values sanitize to null.

**Context:** #141 shipped a temporary hardcoded 7-entry array. #142 replaced it with the live table.

**Rationale:** The UI tag is a sourced historical pattern, not a forecast. An unsourced name on that tag would be fabricated authority.

**Cross-tree mapping:** Recorded as **ADR 022** in `docs/brain/10_DECISIONS.md`.

---

## D27: Test/demo accounts never enter real usage numbers (#146)

**Decision:** `profiles.is_test_account` is the only source of truth. Exclude it from every real-user aggregate (`admin_usage_metrics()`, digest eligibility, any future count). Do not turn Confirm Email off globally. Do not store this flag in `user_metadata`.

**Context:** Prospect testers need pre-confirmed logins without inflating founder-console or investor-facing user counts.

**Rationale:** Admin `email_confirm: true` is per-account. A global confirm-email off switch would weaken real signup. Client-editable metadata could self-flag and hide a real user from metrics.

**Cross-tree mapping:** Recorded as **ADR 023** in `docs/brain/10_DECISIONS.md`.

## D28: Mobile-first responsive baseline — 360px floor, phone is the base style (#186)

**Decision:** Five standing rules for all UI work from 2026-09-23 onward.
1. **360px is the design floor**, not 375px. The test matrix is 360 / 390 / 414 / 768 / 1024.
2. **Base styles are the phone; breakpoint prefixes add desktop.** Never the reverse.
3. **Form fields render at 16px or larger under 768px.** Hard constraint, enforced globally in `globals.css`.
4. **No rendered text below 12px on phone widths.** Use `text-[12px] md:text-[Npx]` to keep the desktop size.
5. **Tables scroll, they never clip.** Every `<table>` needs an `overflow-x-auto` wrapper, and no ancestor may carry `overflow-hidden` on the horizontal axis.

Tailwind's default breakpoints (`sm` 640 / `md` 768 / `lg` 1024 / `xl` 1280) are **settled** — do not introduce custom ones.

**Context:** The product was built desktop-only with a mobile shell bolted on: only 19 of 81 `.tsx` files carried any breakpoint prefix, 328 hardcoded font sizes were under 12px, and two public pages overflowed a 360px viewport by 111px and 117px. The founder could not use the site on their own phone.

**Rationale:** 360px covers two of the top six real mobile resolutions worldwide (~12.4% combined); clearing it clears 390/393/414. The 16px input rule is a documented Mobile Safari behavior, not taste — below it, focusing a field zooms the viewport and strands the user. The 12px floor is an explicit product-quality judgement, **not** a WCAG requirement (WCAG sets no minimum font size; 1.4.4 only requires 200% resize without loss) — it is adopted because sub-10px type reads as a dashboard toy on a product selling research credibility. Keeping Tailwind's defaults avoids re-reasoning every existing responsive utility for no benefit.

**Cross-tree mapping:** Recorded as **ADR 024** in `docs/brain/10_DECISIONS.md`.

## D29: Stitch mobile mocks are layout references only — never copy their strings (#186)

**Decision:** `docs/stitch_mobile/` (commit `d10626b`) is a **geometry and layout reference for the mobile rework, not a content or data source.** Every screen implementation takes its structure (spacing, component arrangement, panel/sheet patterns, icon choices) from the mocks and its **copy, numbers, and claims exclusively from live code and real APIs.** Never copy a string out of a `code.html` file into the product.

Also decided as part of this same pass:
- `ALPHA` badge / tier labelling: **remove** — does not reflect current product status.
- Terminal-atmosphere copy (`NODE: BB-ALPHA-09`, mono data, dense status chrome) stays — it serves the "Bloomberg-grade" positioning. Military-roleplay copy (`SECURITY CLEARANCE`, `CALL-SIGN`, `TACTICAL COMMS ADDRESS`, `ASSIGNED DIVISION`, `.mil` placeholders, `GEOSIGNAL PRO TACTICAL COMMAND SYSTEM`) does not, and is dropped everywhere it appears in the mobile build-out. Product name in every surface is exactly **"Blue Beacon Research."**
- Mobile bottom tab bar order: **FEED / MAP / ALERTS / WATCHLIST / MORE** (not the mock's FEED/MAP/WATCHLIST/BACKTEST/MORE) — ALERTS is promoted because it carries a live unread-count badge that would otherwise be invisible on mobile; BACKTESTING moves into MORE as an occasional-use tool.

**Context:** The mocks were generated from a pre-cleanup snapshot of the app and independently verified (2026-09-23) to reintroduce copy that had already been deliberately removed days earlier for being false — the fabricated `GENESIS-X_V4` engine name, the fixed 71% accuracy stat, `Sub-second synthesis…`, `40-Year Intel Archive`, and ACLED-as-active claims are all confirmed absent from live code but present verbatim in the mocks. The mocks additionally introduce content that was never true: explicit price targets, a `BULLISH SPIKE` directional call, invented infra metrics (latency, SLA, packet loss, a Frankfurt failover DC), untracked commodities (rare earths, freight insurance), and `SENTINEL AI SYNTHESIS` branding.

**Rationale:** Stitch has no access to this project's data-honesty history or standing rules — it designed from whatever screenshots it was given, with no way to know which claims had already been retracted. The palette and typography ARE trustworthy (verified token-identical to `apps/web/tailwind.config.ts` / `globals.css` — see the superseded notice atop both `07_DESIGN_SYSTEM.md` files), so discarding the mocks entirely would waste real design value. Separating "how it's arranged" from "what it says" lets the team use the good half without re-litigating "no fabricated data in the UI" on every screen.

**Cross-tree mapping:** Recorded as **ADR 025** in `docs/brain/10_DECISIONS.md`.

## D30: Mobile UI verification requires real screenshots + a nested-overflow check — neither alone is sufficient (#186)

**Decision:** Two standing additions to how #186 (and any future mobile UI work) is verified, both non-negotiable going forward:
1. **`document.documentElement.scrollWidth - clientWidth` is not sufficient on its own.** Every check must also walk the DOM for any element with computed `overflow-x: auto`/`scroll` whose own `scrollWidth > clientWidth` — any container using `overflow-y-auto` (the main scroll wrapper on most dashboard-layout pages) auto-computes `overflow-x: auto` too per the CSS Overflow spec, hiding real overflow from the document-level number entirely.
2. **A "0px overflow" or "structurally matches the mock" result is not the same as "looks right."** Real screenshots must be inspected, not just measured — `getBoundingClientRect()`/`scrollWidth` checks confirm nothing is clipped or scrolling invisibly, but they cannot catch a title truncated to 8 characters, a table whose most important column is scrolled off by default, or a layout that's technically non-overflowing but unreadable. Both a size check and a rendered screenshot are required before calling any screen "done."

**Context:** PHASE 61's tap-target pass and every phase before it verified using only `document.documentElement.scrollWidth`. The founder reported still seeing real horizontal-scroll problems after that was called "0px, verified" (PHASE 63) — the nested-overflow check found two real, pre-existing bugs the document-level check had never been able to see (`/dashboard`'s feed rows, `/settings`'s 5th tab). Separately, after PHASE 63 shipped a fix for `/dashboard`'s overflow, a side-by-side screenshot comparison against the Stitch mock showed the "fixed" row was technically non-overflowing but visually useless — headlines truncated to ~8–10 characters ("North Kore...", "Deal or destr..."). The same harder look, applied retroactively to `/alerts` and `/calendar`, found two more real instances of the same failure mode: an alert rule's own name truncated to "News ...", and the economic calendar's event table showing Date/Time/Country by default with the actual event name scrolled off-screen as the 4th column. All three were previously reported "closed" or "fine" on the strength of a structural/overflow check alone.

**Rationale:** These two gaps are the same root cause — treating "does not overflow" as equivalent to "is usable." A element can pass every automated width check while still being illegible. Fixing overflow without checking layout usability produces exactly the `/dashboard` regression: solving the bug report while making the actual product worse.

**Cross-tree mapping:** Recorded as **ADR 026** in `docs/brain/10_DECISIONS.md`.

## D31: No Light Theme — Day Mode Control Removed, Not Built Out (Settings > Appearance)

**Decision:** Do not build light mode. The "Day Mode" card in Settings > Appearance is removed; the page now shows a single static, always-selected "Trader (Default)" dark-theme card with no `useTheme`/`next-themes` dependency.

**Context:** "Day Mode" called `next-themes`' `setTheme("light")`, but no `<ThemeProvider>` was ever mounted anywhere in the app, so `useTheme()` fell back to a no-op stub — clicking it did nothing, and the card's own `theme === "light"` selected-state check was permanently false too. That alone would have been a small fix, but a deeper check found the real blocker: `globals.css` has a complete `[data-theme="light"]` CSS-variable block, but `tailwind.config.ts`'s "STITCH GENERATED EXACT TOKENS" block redefines the same class names the app actually uses (`bg-surface-container`, `text-on-surface`, etc. — roughly 50 files across the app, plus 21 files with literal `text-white`) as hardcoded hex values, fully disconnected from those variables. Making light mode real would require re-pointing Tailwind color classes across the whole app, not a settings-page fix.

**Rationale:** Per the standing rule against shipping non-functional UI as if real, and the scope-discipline rule against a UI task growing into unscoped infra work, a dead control that looks interactive is worse than removing it. Founder confirmed this directly (2026-09-24) instead of defaulting to building the feature out.

**Cross-tree mapping:** Recorded as **ADR 027** in `docs/brain/10_DECISIONS.md`.

---

## D32: `/map`'s full signal dataset stays behind login — no anon RLS policy on `signals`

**Decision:** Did not add an `anon`-role SELECT RLS policy on `signals`. `/map` was added to `proxy.ts`'s protected-route list instead, so it now requires login like every other dashboard-tier page.

**Context:** A live "`/map` shows 0 total for every filter" report (2026-09-26) turned out to be caused by `/map` missing from the protected-route list, not an RLS gap — a logged-in user's access was already fully correct. The investigation brief also floated an anon RLS policy as a possible safety net, conditional on an existing public-facing signals view to match scope against. One exists: the homepage shows a single curated active signal plus a bare count to logged-out visitors. That's a much narrower shape than the map's full, fully-filterable ~2,961-row dataset — matching it would mean exposing the core paid product without login.

**Rationale:** Per the scope-discipline standing rule, a bug report about one symptom doesn't license expanding what's publicly accessible as a side effect of the fix. Whether any subset of `/map` should ever be a public teaser (like the homepage) is a founder/positioning call, not something to infer from "an RLS policy would technically make the zero go away."

**Cross-tree mapping:** Recorded as **ADR 028** in `docs/brain/10_DECISIONS.md`.

## D33: Supabase Auth is proxied through a BBR-owned domain — never expose the raw `*.supabase.co` hostname in a user-visible auth flow

**Decision:** A Cloudflare Worker at `auth.bluebeaconresearch.com` proxies Supabase's REST/Auth/Storage/Realtime traffic (Host-header rewrite) so OAuth screens and auth redirects show a BBR domain, never the raw project URL. `apps/web`'s auth-flow clients read the base URL through a helper that defaults to the raw URL until an env var is explicitly set post-verification — the service-role REST client is excluded and always uses the raw URL directly. **Standing rule:** the proxy's CORS allowlist is never a wildcard — exact production domains plus a regex scoped to this project's real Vercel preview naming pattern, since a wildcard origin combined with credentialed cookies would let any site relay requests using a visitor's session.

**Context:** Google's OAuth consent/redirect flow visibly showed the raw Supabase project domain, inconsistent with the product's premium positioning and tying the login flow's visible identity to infrastructure BBR doesn't control.

**Rationale:** Env-var-gated rollout (not a direct URL swap) is deliberate given the 2026-08-28 auth-path outage already on record — auth-path changes get verified end-to-end in preview before touching production, never flipped on directly.

**Cross-tree mapping:** Recorded as **ADR 029** in `docs/brain/10_DECISIONS.md`.

## D34: Chart-attribution GDELT backfill — historical signals are excluded from new-signal alert dispatch, not hidden from the feed (#207/#228 Phase 2)

**Decision:** A signal retroactively discovered via the GDELT historical-backfill path (`is_backfilled = true`) behaves exactly like any other signal — feed, chart attribution, search — except it never triggers `dispatchAlertsForSignal` ("new signal" Telegram/email/Discord alerts), on either a fresh insert or an escalation merge. Briefing generation (severity ≥ 7) still runs.

**Context:** Phase 1 (`cb12e82`/`dc7dc45`) only explains chart moves from BBR's own DB. Phase 2 queries GDELT's historical archive when that lookup finds nothing and writes a real signal through the normal ingestion path. The task spec for this work cited a founder decision in a a planning note that is not in this repo file that does not exist anywhere in the repo — no record of it exists in this file or `LIVE_TODO.md` either. Made live in this session instead of guessing; flagged per the doc-precedence/citation-verification rule in `CLAUDE.md`.

**Rationale:** A push alert about an event from weeks ago, triggered by a user simply clicking a chart point, would be actively misleading — "new signal" alerts exist specifically for timeliness. Suppressing only the dispatch (not the row) keeps the signal useful everywhere else it's supposed to be.

**Cross-tree mapping:** Recorded as **ADR 030** in `docs/brain/10_DECISIONS.md`.

## D35: Concurrent-session cap defaults to disabled, opt-in via `DEVICE_LIMIT_ENABLED`

**Decision:** Eviction in the 2-device concurrent-session cap is now gated behind a `DEVICE_LIMIT_ENABLED` env flag (`apps/web/lib/flags.ts`, same pattern as `PROJECT_READY`), enabled only when exactly `"true"`; default is disabled. Session-row insert and 30-day stale cleanup still run unconditionally either way.

**Context:** This feature (shipped 2026-09-27) was documented as blocked on a migration Claude Code's deploy gate had denied. A direct SQL check during this task found the `user_sessions` table already live in production — the migration was applied without the docs being updated, so eviction had been running unconditionally with no off-switch. Feature has no `apps/backend` code at all, despite the task instructions assuming it did.

**Rationale:** The task asked for the parking comment to cite a planning note that is not in this repo — the same unverifiable reference already flagged in D34/ADR 030's history. Repo-wide search again found no such doc/ticket, so it was dropped per the no-fabricated-citations rule and replaced with the real decision date and toggle mechanism.

**Cross-tree mapping:** Recorded as **ADR 031** in `docs/brain/10_DECISIONS.md`.

## D36: "What would change this assessment" (`invalidation_condition`) is shown on the event detail Analysis tab only — never SignalCard, the dashboard feed, or the quick-view drawer (#216)

**Decision:** `classifyEvent()`'s new `invalidationCondition` field (a one-sentence, plain-language statement of what specific reported fact would undercut the event's market-impact read, grounded in the article's own claim) is rendered in exactly one place: a labeled section on `events/[id]/page.tsx`'s Analysis tab (`data-testid="invalidation-condition"`). Not added to `SignalCard.tsx`, the dashboard feed, or `SignalQuickView.tsx`.

**Context:** The task instructions for this work cited "a section that is not in this repo" as the source of this scope restriction. The 2026-09-26 feed-ranking note is a real, closed prior task (2026-09-26, feed ranking/skeleton loaders/breadcrumbs/country flags — see ADR/changelog entries for that date) but every record of it in this repo refers only to "Part A"; no "Part D" appears anywhere (`docs/`, `git log --all`). Repo-wide search found no such doc/ticket, matching the same fabricated-citation pattern already flagged in ADR 031 and ADR 030 — so the citation was dropped per the standing no-fabricated-citations rule.

**Rationale:** The Analysis-tab-only scope stands on its own merits regardless of the unverifiable citation: it's a deep-dive, analyst-briefing-style field (one sentence of reasoning, not a glanceable badge), and the dense card/feed/drawer surfaces have repeatedly had filler trimmed from them (see the 2026-09-26 drawer-trim entry) rather than grown. A second, separate task in this same batch (a point-in-time-integrity audit for the backtesting engine, cited to the same 2026-09-26 planning note) was dropped entirely rather than partially fabricated — see `LIVE_TODO.md` for that finding.

**Cross-tree mapping:** Recorded as **ADR 032** in `docs/brain/10_DECISIONS.md`.

## D37: Headline-placement severity bonus disabled — kept as a live, zero-value constant, not reverted (founder decision D9, 2026-10-01)

**Decision:** `HEADLINE_PLACEMENT_SEVERITY_BONUS` (`apps/backend/src/services/claude.service.ts`) is set to `0`. `applyHeadlinePlacementBonus()`, the `detectHeadlinePlacement()` call in all three live collectors (`gnews`/`gdelt`/`rss`-collector.ts), and the `[headline-placement]` log line are left completely unchanged and still run on every classification — only the bonus's numeric effect is off. Re-enabling requires both: (a) a placement test redesigned so it does not fire on generic geopolitical/market vocabulary, and (b) validating the underlying claim against BBR's own `signal_outcomes` rather than RavenPack's unverified webinar statement.

**Context:** The bonus (shipped same day, `0d0da9a`) added +1 severity whenever `detectHeadlinePlacement()` judged a story's trigger keywords to be in the headline. Founder verification measured this against all 2,993 stored signals: the detector reuses `relevance-filter.ts`'s ~192-keyword list (including generic terms like "market", "trade", "bank", "deal", "fund"), broad enough that ~89.5% of titles matched "headline." At that hit rate the bonus was effectively a near-uniform +1 on every classification, not a placement signal — crossing the briefing/alert threshold, the feed's visibility floor, and able to trigger `signal-merge.ts`'s escalation branch on placement alone.

**Rationale:** This is a narrow, disclosed, disable-by-constant correction, not a reversal of the original bonus-only/fully-logged design — that design stays in place for whenever the detector is fixed. Disabling via the existing constant (built with exactly this rollback path in mind) avoids re-doing the collector wiring later, and keeping the log line live means the real headline/body/none split keeps accumulating as the dataset a redesigned detector would be validated against.

**Cross-tree mapping:** Recorded as **ADR 033** in `docs/brain/10_DECISIONS.md`.

## D38: Asset taxonomy extended to USDINR; no equities/stocks (founder decision, Oct 5 2026)

**Decision:** USDINR is a tagged forex pair across the full stack — `claude.service.ts` classifier (`ALLOWED_FOREX_PAIRS` + aliases `USD/INR`/`RUPEE`/`INDIAN RUPEE`/`INR`), `price-syncer.ts` (`USDINR=X`, verified live via a real `yf.quote()` call), `price-history.ts`, `prices.ts`, `apps/web/app/api/prices/route.ts`, `packages/shared/src/constants/commodities.ts` (`FOREX_PAIRS`), and both filter lists (`apps/backend/src/routes/commodities.ts`, `apps/web/lib/signal-filters.ts`). Decision D2b (no equities, no stocks) stands — this taxonomy is commodities + forex pairs only, nothing beyond.

**Context:** W7-ASSETS (`b24f88e`) added classifier coverage for COPPER/XAGUSD but left them out of the two user-facing filter lists; this same ticket (W7-ASSET-LISTS) closes that gap and adds USDINR per founder decision D2a. MCX turnover mix was cited as background for the decision but is a secondary-source number and is not quoted anywhere in code.

**Rationale:** USDINR is real, Yahoo-verified market data with a direct classifier/price-sync/filter path already proven out for the other six forex pairs (#87) — extending the same pattern is low-risk. Equities/stocks are explicitly out (D2b): BBR's positioning is commodities and currency pairs for commodity traders/import-export SMBs/fund analysts, not an equities product.

**Cross-tree mapping:** Recorded as **ADR 034** in `docs/brain/10_DECISIONS.md`.

## D39: When the daily Anthropic budget is closed, defer — do not classify heuristically. Amends ADR 005 for `budget_closed` and `spend_limit` only (founder decision 2026-10-05)

**Decision:** `classifyEvent()` now returns `{ deferred: true, deferReason: "budget_closed" | "spend_limit", materialityPass: false, ... }` instead of calling `heuristicClassify()` for those two reasons only. The 3 live collectors (`gdelt`/`gnews`/`rss-collector.ts`) each check `isAnthropicBudgetAvailable("ingestion")` at the start of their cycle and fetch/write nothing if closed; `reconciliation.ts` does the same at the top of its own run. All 4 callers check `deferred` before `materialityPass`, skip the signal insert and `logMaterialityRejection` (so `materiality_checked_at` stays unset — the row waits for a later, open-budget cycle), and stop the rest of that batch. `pipeline-status.ts` records `budgetClosed` on `pipeline:last_run` for the status page's honest line (read side already shipped in W8-BUDGET-STATUS); the zero-yield alert is suppressed while closed. Transient errors (`api_error`, `json_parse`) are unchanged — still heuristic fallback.

**Context:** ADR 005 made `heuristicClassify()` (severity capped at 6) the universal fallback whenever a real Claude call couldn't happen. Founder decision 2026-10-05 draws a line through that: `budget_closed`/`spend_limit` are process-wide "no classification is possible right now" conditions, not per-article failures, and get a different, honest answer. GDELT returns only its newest 250 articles and RSS keeps only the last 4 hours, so news published while the budget is closed can be lost.

**Rationale:** A keyword-only heuristic guess presented as a real classification is worse than no signal for a materiality-gated product. Waiting a day for the budget reset costs nothing for a `raw_event` already in the DB — it just waits. The real, disclosed cost is on the fetch side: GDELT only ever returns its newest 250 records and RSS only keeps a 4h article-age window, so news never fetched during a closed window can be permanently lost once it ages out — unlike a cached/delayed feed. `ORPHAN_MAX_AGE_HOURS` was raised 12h → 36h (24h worst-case closed window × 1.5 margin) rather than building new cross-run "budget reopened at" state, since reconciliation already skips querying entirely while closed and a never-attempted row shouldn't be swept into "permanently stale" on wall-clock age alone.

**Cross-tree mapping:** Recorded as **ADR 035** in `docs/brain/10_DECISIONS.md`.

## D40: Temporary Anthropic errors defer instead of falling back to the heuristic; gate rule (a) clarified (founder decision 2026-10-06)

**Decision:** `classifyEvent()` now also returns a deferred result for `api_error` and `json_parse`. `heuristicClassify()` remains only for `no_client` (no API key: local/dev). Callers use exported `shouldStopBatch(deferReason, httpStatus)`: stop the rest of the batch for `budget_closed`, `spend_limit`, and service-level `api_error` (network, HTTP 5xx, 529, 429, 401, 403); skip only that event for `json_parse` and request-specific HTTP 400/404/413 (Anthropic API Errors documentation). A deferred row keeps `materiality_checked_at` null so reconciliation retries it, bounded by existing `ORPHAN_MAX_AGE_HOURS` (36) and the existing 30-minute reconciliation cron. Gate rule (a) gained one clarifying sentence: a decision, quota, price announcement or data release reported today is new information even when the number is unchanged or expected.

**Context:** ADR 035 / D39 deferred `budget_closed` and `spend_limit` only. Transient Anthropic failures still used the keyword heuristic. Live data on 2026-10-05 showed the materiality gate rejecting 5 of 5 OPEC+ decision headlines as "routine, no new information" even though rule (a) only excludes a reminder of a previously-known schedule.

**Rationale:** A heuristic signal is capped at severity 6 and is less reliable than a real Claude read; waiting is bounded by the existing reconciliation constants. OPEC+ decisions were being rejected against the gate's own written rule.

**Cross-tree mapping:** Recorded as **ADR 036** in `docs/brain/10_DECISIONS.md`.

## D41: Classifier prompt includes a cleaned article excerpt when the feed stored one (2026-10-06)

**Decision:** When a cleaned excerpt is available, `classifyEvent()` inserts it immediately after the Date line, inside `"""` delimiters, labeled as untrusted publisher-feed text to treat only as facts about the event. The excerpt is HTML-stripped, entity-decoded, control characters removed, at least 20 characters, and not a repeat of the title; `"""` inside it is rewritten to `'''`; longer text is cut at the last space before 400 characters. A null excerpt leaves the user prompt byte-for-byte unchanged. GDELT items never get an excerpt. The materiality-gate wording is unchanged. GAP: 400 characters (about 100 tokens at the common 4 characters per token rule of thumb, not measured here) is a design choice, not a researched value. Measured 2026-10-06 over 3 days of raw_events: RSS summary median 338 characters, 90th percentile 630; GNews median 158, 90th percentile 436; GDELT has none.

**Context:** `classifyEvent()` sent the model only the headline. RSS and GNews already store a summary on `raw_events.summary`, and the collectors already pass `rawEvent.summary`, but that text was read into `summaryText` and used only by the keyword fallback. Proven in code on 2026-10-06: the user prompt's event block was title, country, type, and date, with no article text. The model then rejected stories with reasons about text it never saw (for example "the article body does not disclose"). GDELT items have no summary.

**Rationale:** The classifier saw only titles, proven in code on 2026-10-06. Oct 5 average input was 2,588 tokens per call and $0.00438 per call. About 100 extra tokens at $1 per million input tokens is about $0.0001 per call (about 2 to 3 percent of that call cost), roughly $0.07 a day at 685 calls.

**Cross-tree mapping:** Recorded as **ADR 037** in `docs/brain/10_DECISIONS.md`.

## D42: Daily Anthropic ingestion-classification budget cap, time-boxed (founder decision 2026-10-08)

**Decision:** Budget cap is $2/day for 7 days from 2026-10-08. Review on 2026-10-16.

**Context:** `ANTHROPIC_DAILY_BUDGET_USD_INGESTION` already defaults to $2/day (`DEFAULT_DAILY_BUDGET_USD` in `apps/backend/src/lib/anthropic-budget.ts`, also `apps/backend/.env.example`) when the env var is unset. A prior docs-sync pass flagged this ADR as owed and left it unwritten pending a founder-stated figure.

**Rationale:** Confirms the existing $2/day default as the deliberate, founder-set figure rather than an unreviewed fallback, and puts a short, dated review window on it instead of leaving it open-ended.

**Cross-tree mapping:** Recorded as **ADR 038** in `docs/brain/10_DECISIONS.md`.

## D43: Price-Data Rights Memo Required Before Paid-Product Use

**Decision:** A price-data rights memo must be completed before any price-data source is used for the paid product. Yahoo Finance (via `yahoo-finance2`) is a development and test source only until then.

**Context:** BBR's live price sync (`price-syncer.ts`, `price-history.ts`, `prices.ts`) currently uses Yahoo Finance data via the `yahoo-finance2` package. No rights/licensing review of that source for paid-product use has been done.

**Rationale:** Shipping a paid product on a data source without a completed rights review is a legal exposure the team has not evaluated; gating paid-product use behind a memo keeps Yahoo usable for development and testing without implying it has been cleared for commercial use.

**Cross-tree mapping:** Recorded as **ADR 039** in `docs/brain/10_DECISIONS.md`.

## D44: `apps/backend` now depends on `@blue-beacon-research/shared` (W-REGISTRY commodity registry)

**Decision:** `apps/backend` now has `@blue-beacon-research/shared` as a `workspace:*` dependency and imports the new `COMMODITY_REGISTRY` from it in `price-syncer.ts`, `claude.service.ts`, `relevance-filter.ts`, and `price-history.ts`. The prior "duplicate rather than depend" pattern in `signals.ts` / `relevance-rank.ts` is unchanged — this covers only the commodity-registry imports, not a blanket reversal.

**Context:** `signals.ts` and `relevance-rank.ts` both carried a comment stating apps/backend deliberately avoids depending on `@blue-beacon-research/shared`. W-REGISTRY (2026-10-10) consolidated every per-commodity-asset fact hand-duplicated across five files into one `COMMODITY_REGISTRY` export in the shared package, and the task required the four backend consumers to derive from it.

**Rationale:** The task explicitly asked for one registry; honoring that required the dependency. Flagged here because it reverses a previously deliberate, twice-stated architectural choice elsewhere in the codebase. Also required adding `"type": "module"` to `packages/shared/package.json` — without it, `tsx` (used by backend tests/scripts) transpiled the package's `export *` barrel to CommonJS and Node's ESM/CJS interop only exposed `default`/`module.exports`, not the real named exports.

**Cross-tree mapping:** Recorded as **ADR 040** in `docs/brain/10_DECISIONS.md`.

**Reversed 2026-10-10:** apps/backend does not depend on packages/shared at runtime. Compiled node output cannot load shared's TypeScript source, and Railway builds from root directory /apps/backend. The registry is duplicated in apps/backend/src/lib/commodity-registry.ts and a parity test keeps both copies equal.

## D45: Asset admission by coverage state, 2026-10-10

**Context:** BBR's roadmap for which commodities/currencies to add next had been judged partly by how many assets competitors claim to cover (vendor-stated numbers that differ from each other and are not independently audited) and partly by an unwritten headline-count threshold. Neither is a sound admission bar.

**Decision:** An asset moves up three states. (1) Event coverage: a named exposure from an allowed source type (agency report, peer-reviewed study, regulation, BBR's own data, or a competitor's published coverage) plus a classifier mapping test reported as "N correct of M." No headline-count threshold. (2) Price coverage: a verified ticker plus acceptable data rights. (3) Historical validation: enough valid observations; the minimum count has no source, so it is an open gap; the out-of-sample rule stays. User evidence orders the queue but does not block event coverage. No numeric breadth target (no "30+" or "20+").

Roadmap: T1 — TTF gas, RBOB gasoline, heating oil (code merged 2026-10-10; backend deploy pending) and a shipping lens built on existing fields (event_category, shipping_proximity, market_mechanism). T2, event coverage first — vegetable oils, soybeans and soybean oil, sugar, aluminium, nickel, coffee, cocoa. T3, catalogue only — cotton, rice, livestock, fertiliser, iron ore and steel, lumber, oats.

Note: sugar (SB=F) and cotton (CT=F) fail yf.quote() with a schema validation error on yahoo-finance2 4.0.0 (chart() works); whether 4.0.3 fixes it is untested.

**Rationale:** A probe on 2026-10-09 showed 18 of 20 candidate tickers return clean daily data; competitor coverage numbers are vendor-stated and differ from each other.

**Cross-tree mapping:** Recorded as **ADR 041** in `docs/brain/10_DECISIONS.md`.

## D46: Price history reads — auth decision from the auth-address client, data reads use the server key (2026-10-11)

**Context:** `/api/prices/history` and `/api/prices` (Tier 1) built their own cookie-scoped Supabase client from `NEXT_PUBLIC_SUPABASE_URL` + `cookies()`. Login runs through `NEXT_PUBLIC_SUPABASE_AUTH_URL` (the auth proxy, added 2026-09-27), so the cookie names Supabase sets at login never matched what a client built from the raw project URL expects. Both routes saw no valid session, fell back to anonymous RLS, and returned zero rows — logged-in users got empty price charts and sparklines site-wide (the 1M chart and every watchlist sparkline use `/api/prices/history`); Vercel logs showed "Invalid Refresh Token: Refresh Token Not Found" on both routes.

**Decision:** Price history reads. Auth decision comes from the auth-address client (`getRouteSupabaseClients`); data reads use the server key. No route builds a cookie client from the raw project URL for session decisions, because the cookie name depends on the address and login uses the auth proxy address (env var created 2026-09-27).

**Rationale:** `lib/supabase-server.ts`'s `getRouteSupabaseClients()` already resolves `user` through the auth-proxy-routed client and separately exposes a service-role `supabase` client for the actual table read — exactly the split these two routes were missing. Reusing it instead of hand-rolling a third cookie client avoids reintroducing this exact class of bug a third time (see the SSE 401 history already documented in `lib/supabase-server.ts`).

**Cross-tree mapping:** Recorded as **ADR 042** in `docs/brain/10_DECISIONS.md`.

## D47: Price-source policy, 2026-10-11

**Context:** Live prices come from Yahoo Finance through `yahoo-finance2`. On 2026-10-10 a price-data rights review was required before any price source is used in a paid product, and Yahoo was limited to development and test until that review. BBR has no paying customers.

**Decision:** Yahoo-sourced prices are development and test only while BBR has no paying customers. No new Yahoo assets are added. Before the first paying customer, each priced asset moves to a free source with clear display rights, events-only coverage, or a licence funded by revenue. A lawyer reviews the price-data questions before go-live.

Free sources with clear terms found: EIA (US petroleum spot, weekly lag), ECB (6 of 7 FX pairs), World Bank Pink Sheet (monthly; licence default CC BY 4.0 with per-dataset exceptions, Pink Sheet file line unconfirmed).

**Rationale:** A paid product needs a price source whose display rights are known. The three sources above publish terms. The Pink Sheet file's own licence line is still unconfirmed, so it is not treated as cleared.

**Cross-tree mapping:** Recorded as **ADR 043** in `docs/brain/10_DECISIONS.md`.

## D48: Tier-2 assets are event-only, 2026-10-12

**Context:** On 2026-10-10, asset admission moved to coverage state. Vegetable oils, soybeans and soybean oil, sugar, aluminium, nickel, coffee, and cocoa were the event-coverage-first list. They had no cleared price source.

**Decision:** `VEG_OILS`, `SOYBEANS`, `SUGAR`, `COFFEE`, `COCOA`, `ALUMINIUM`, and `NICKEL` use provider `"none"`. They have no price feed or chart, and they add no ingestion filter anchors until a measured test shows no harm to existing assets. Pages show "NEWS ONLY (NO PRICE FEED)". Tag precision is checked by reading the first 15 tagged signals.

**Rationale:** Event coverage can ship without a price series. Empty filter anchors leave the existing keyword path unchanged until a test shows the new tags do not change keep or drop results for assets that already have prices.

**Cross-tree mapping:** Recorded as **ADR 044** in `docs/brain/10_DECISIONS.md`.

## D49: Filter expansion rules, 2026-10-12

**Context:** The tier-2 assets have no filter anchors. Extra retrieval would change which headlines reach the materiality gate and could change yield on assets that already have coverage.

**Decision:** New retrieval flags `T2_PAIR_RULE`, `GNEWS_T2_QUERY`, and `GDELT_T2_QUERY` default OFF. They are switched on one at a time, 24 hours apart, only after drop-store data is read. `T2_PAIR_DAILY_MAX` (default 20 per UTC day, in memory, resets on restart) bounds extra gate calls. The rule may only add keeps, never remove one (property test). Rollback is unsetting the flag.

Old-asset guard: compare 3-day per-asset signal counts before and after each flag. Roll back if any old asset falls below its lowest Oct 6–10 value two days running.

`GATE_SHADOW_ENABLED` stays off. Its own bucket `ANTHROPIC_DAILY_BUDGET_USD_SHADOW` defaults to $0.50 a day.

The thresholds above are working rules from BBR's own data, not published standards.

**Rationale:** Turning every retrieval change on at once would make a yield drop impossible to attribute. The pair rule is written so it can only add a keep. The daily slot and the shadow budget cap the extra paid calls. The Oct 6–10 floor is taken from BBR's own counts.

**Cross-tree mapping:** Recorded as **ADR 045** in `docs/brain/10_DECISIONS.md`.

## D50: Speed and timing claims on the site

**Context:** Measured delay from the earliest linked report to our flag is a median of about 171 minutes over open collection hours since 2026-10-06, about 12 hours for signals whose first source was the free GNews plan, and about 43 minutes for signals whose first source was RSS. Advertising rules in the UK (CAP Code), the US (FTC substantiation) and India (CCPA 2022) treat an unqualified "fastest" as an objective comparison that needs evidence before it is printed.

**Decision:** (a) No speed superlative (fastest, quickest, first to, real-time, instant) in site or ad copy until a public benchmark exists. (b) A speed number may be shown only if it is read live from the database, carries its window and count in the same line, and links to a public method page. (c) The tagline "Intelligence before markets move." stays parked. (d) Internal pitch lines such as "Bloomberg-grade", "same intelligence quality" and "we win on speed" are not used in site or ad copy. (e) Timestamp labels are Published or First seen by GDELT, Fetched by BBR, Flagged by BBR, and Delay measured from the earliest linked report. Times are shown in UTC.

**Rationale:** The open-hours median is about 171 minutes, and the free GNews path is about 12 hours, so a speed superlative would not match this record. The advertising rules above treat "fastest" as a comparison that needs proof. A number on the site has to be the live figure, with its window, its count, and a method page.

**Cross-tree mapping:** Recorded as **ADR 046** in `docs/brain/10_DECISIONS.md`.

## D51 — Eight canonical signal regions (2026-10-15)

**Context:** `signals.region` was free text. Most recent rows already matched a short list after case and hyphen folding. The rest were multi-region strings or sub-regions.

**Decision:** New classifications store one of `middle-east`, `eastern-europe`, `europe`, `north-america`, `south-america`, `asia-pacific`, `africa`, `global`. `americas` remains a legacy id. The first named segment of a multi-region string is the primary region. A country's region is the strict majority of canonical labels already stored for that country, otherwise UN M49. The country value `Global` is `global`.

**Rationale:** Those eight ids match the competitor region chips and BBR's own counts. Writing one id keeps filters and alert rules on one list.

**Cross-tree mapping:** Recorded as **ADR 047** in `docs/brain/10_DECISIONS.md`.

## D52: No brand, colour or font change without founder approval (2026-10-17)

**Context:** On 2026-10-17 a restyle (new palette, Plex Sans + Newsreader fonts, a reworked desk shell, keyword presets, and a desk-polish pass) shipped across five commits without founder approval. It conflicted with the existing brand kit and design system and was reverted in full: `b6eac54`, `c4abe33`, `68125a7`, `c19367e`, `61381c3`.

**Decision:** No brand, colour, or font change ships without explicit founder approval first. This covers palette tokens, typography, and shell/layout restyles — not ordinary component or copy work that stays inside the existing design system.

**Rationale:** The restyle had to be reverted in full because it was never approved and conflicted with standing brand and design-system constraints. Requiring approval before the work ships, rather than after, avoids repeating a five-commit revert.

**Cross-tree mapping:** Recorded as **ADR 048** in `docs/brain/10_DECISIONS.md`.

## D53: Daily AI budget stays at $2 until go-live; no monthly limit variable; gate shadow trial stays off (2026-10-17)

**Context:** Ingestion spend was $2.00 on each full UTC day from 2026-10-09 to 2026-10-16, at about 405 to 410 calls. On 2026-10-16 collection stopped at about 05:02 UTC after GDELT returned 205 of 444 raw rows (17 of the 205 linked to signals, against 30 of 94 for GNews and 33 of 145 for RSS), against about 09:32 UTC on 2026-10-15. Signals per day were 71 and 75. On 2026-10-12 and 2026-10-13 no signals were stored because the Anthropic Console monthly limit blocked calls (that limit is set in the Console, not by a BBR variable).

**Decision:** Keep `ANTHROPIC_DAILY_BUDGET_USD_INGESTION` at 2 on the workers and backend services until go-live, then raise to 4 with the one-day test. Do not set `ANTHROPIC_MONTHLY_LIMIT_USD` (the daily caps are the control; the monthly-warning code stays inert). `GATE_SHADOW_ENABLED` stays unset. The existing sentence in the 2026-10-12 filter-expansion entry that says the gate shadow stays off remains true.

**Rationale:** Money limits how long collection runs, never how well one article is judged.

**Cross-tree mapping:** Recorded as **ADR 049** in `docs/brain/10_DECISIONS.md`.

## Analytics stays off until the visitor accepts (2026-11-07)

**Context:** PostHog initialized whenever an analytics key was set. Visitors had no way to refuse it, and campaign tags were stored on arrival.

**Decision:** PostHog stays off until the visitor accepts. The privacy page names PostHog, hosted in the EU region. It counts page visits and sign-up steps. A later decline opts out and resets. Cookie settings in the footer changes the choice. Campaign tags are stored in the browser only after acceptance. Lead and sign-up forms still read tags on the current page address. No retention period is set. The key is not configured, so nothing is sent.

**Rationale:** The founder set this on 2026-11-07. Whether first-party attribution needs consent is a design choice, not a researched legal conclusion.

**Cross-tree mapping:** The same entry is in `docs/brain/10_DECISIONS.md`.

## D54: No raw statistical confidence number anywhere in the product UI (2026-12-12)

**Context:** The confidence value the classifier self-reports (its own certainty in its read of an event, not a calibrated probability of a price move) was printed as a percent in four places: the public homepage's featured-signal card ("Classification confidence"), the dashboard's featured card (`data-tour="confidence-score"`), `SignalQuickView.tsx`'s preview drawer, and per-asset `CommodityChip` aria-labels. Chips had already been fixed to show ticker/direction only in an earlier pass, but the other three spots still printed `Math.round(confidence*100)%`, and `lib/help-faq.ts`'s FAQ answer still described it as shown "on the featured card, stream rows, and some previews."

**Decision:** No raw confidence percent is shown anywhere in signed-in or signed-out product UI. The screen-reader label on commodity chips keeps the exact wording "model classification confidence N%" (accessibility text, not visible UI). The confidence value itself stays in every API response and type — this is a display-only rule, not a data-removal rule.

**Rationale:** The number is a self-reported model certainty, not a calibrated probability of a price move — showing it as a precise percent invites readers to treat it as one. This decision was made in the separate business-planning/research tool (project research docs, October 2026); recording it here because this repo had no record of it and TASK NODATA-CONF-F1 Part 2 is the enforcement of it.

**Cross-tree mapping:** Recorded as **ADR 050** in `docs/brain/10_DECISIONS.md`.
