# 10_DECISIONS.md — Architectural Decision Records (ADRs) & Trade-offs

> **📍 Doc status — current as of 2026-09-26 for standing rules.** Latest ADRs through ADR 033 / D37. Day-to-day: `docs/brain/LIVE_TODO.md`. The external session TODO is not in this repo.

This document records the foundational architectural decisions, framework selections, infrastructure trade-offs, underlying assumptions, and system risks for Blue Beacon Research.

---

## A watchdog may auto-restart the Supabase project, off by default (2026-11-17)

### Context

From 2026-11-14 to 2026-11-16 the database was unreachable roughly 36 of 47 hours on the free Supabase plan, and nothing recovered it automatically — the existing "database not reachable" email (ADR from 2026-11-03) only notifies, it never acts.

### Decision

After 6 consecutive failed probes (double the existing 3-check email threshold), `lib/db-unreachable-alert.ts` may call the Supabase Management API's project-restart endpoint, guarded by all of: the `SUPABASE_AUTO_RESTART` env var set to exactly `"on"`, a `SUPABASE_ACCESS_TOKEN` present, a 3-hour Redis cooldown between attempts, and a cap of 3 restart attempts per UTC day. Admins get one email either way (restart requested, or restart failed with the HTTP status/error). Neither env var is set anywhere today — **the feature is inert until a founder opts in.** The access token is never logged, returned, or emailed.

### Rationale

6 checks, a 3-hour cooldown, and 3 restarts a day are engineering choices with no outside source, chosen to make an unattended restart attempt rare and bounded rather than a possible restart-loop. Making this strictly opt-in (two separate env vars, both unset by default) means shipping the capability carries zero production behavior change until a founder deliberately turns it on.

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

## 1. ADR 001: Selection of Next.js 16 App Router for Web Terminal

### Context

The platform requires an institutional dark terminal interface with fast initial page load (SEO for landing page) combined with protected real-time dashboard routes.

### Decision

Adopt Next.js 16 (`apps/web`) using the App Router, `@supabase/ssr` middleware, and React 19.

### Rationale

- **SSR & SEO**: Server-side rendering for `/` and public pages guarantees optimal search engine indexing.
- **Middleware Guarding**: `middleware.ts` enables zero-latency route checking for authentication and `isProjectReady` gating before rendering page components.
- **Developer Velocity**: Seamless monorepo integration with shared TypeScript types (`packages/shared`).

---

## 2. ADR 002: Fastify REST Backend vs. Next.js API Routes

### Context

High-frequency ingestion workers, background alert routing, and external developer APIs require high-throughput Node.js execution.

### Decision

Decouple the backend API into a dedicated Fastify REST server (`apps/backend`) running on port 3001 rather than using Next.js route handlers exclusively.

### Rationale

- **Throughput**: Fastify is significantly faster with lower overhead than Next.js serverless functions.
- **Long-Running Process Isolation**: Background workers (`workers.ts`) and cron schedulers require persistent Node.js event loops, which are prohibited in serverless environments like Vercel.
- **Schema Validation**: Built-in Zod schema compilation and Fastify plugin ecosystem.

> ⚠️ UPDATED 2026-09-20 — Fastify `@fastify/swagger` `/docs` is **dev/test only**. Production previously served unauthenticated OpenAPI; that is closed, not a public developer portal. The browser's `/api/signals` BFF reads Supabase directly and does not proxy Fastify.

---

## 3. ADR 003: Upstash Redis & BullMQ for Background Processing

### Context

Ingesting 350+ global news feeds every 15 minutes and dispatching sub-second alerts requires reliable queue management with retry logic.

> Updated 2026-10-07: news ingestion now runs every 30 minutes (INGESTION_INTERVAL_CRON)

### Decision

Utilize BullMQ backed by Upstash serverless Redis.

### Rationale

- **Decoupled Heavy Operations**: AI prompts (Anthropic API calls take 1–3s) are isolated from HTTP request/response loops.
- **Concurrency & Backoff**: BullMQ provides automatic exponential backoff, rate-limiting, and dead-letter queues out of the box.
- **Serverless Redis**: Upstash Redis allows seamless scaling without managing self-hosted Redis servers.

---

## 4. ADR 004: Supabase PostgreSQL for Relational Data & RLS Security

### Context

Geopolitical signals, user preferences, alert rules, and API keys require strict tenant isolation and complex relational querying.

### Decision

Adopt Supabase PostgreSQL with native Row Level Security (RLS).

### Rationale

- **Database-Level Isolation**: RLS policies (`auth.uid() = user_id`) enforce security directly inside PostgreSQL, eliminating multi-tenant data leaks regardless of API layer bugs.
- **Full-Text Search**: Built-in GIN index support (`to_tsvector`) for fast text search on signal titles and summaries.
- **Ecosystem Integration**: Unified authentication, database migrations, and real-time subscriptions.

---

## 5. ADR 005: Heuristic Fallback Classifier (No Vendor Lock-in)

### Context

Claude API credits can exhaust. BullMQ workers require Redis to be operational. Both are external dependencies that can fail.

### Decision

`ClaudeService.classifyEvent()` wraps the Anthropic API call in a try/catch and falls back to a **keyword-based NLP heuristic classifier** when the API fails.

### Market Impact Integrity

- The heuristic fallback is conservative by design: it only emits commodity impacts when direct textual evidence exists.
- It must never invent market exposure to populate UI cards or assign a synthetic `USOIL` volatile impact when no commodity signal is present.
- If no defensible asset impact exists, the fallback returns an empty `commodityImpacts` array.
- Commodity asset symbols are validated against the approved product list to prevent unsupported or invented assets.

### Rationale

- **100% Pipeline Reliability**: Signals are ALWAYS created regardless of Anthropic credit balance, rate limits, or API outages.
- **No Mock Data**: Real news articles are processed into real signals, just without AI-enhanced analysis.
- **Zero Cost Fallback**: Heuristic classifier runs fully in-process with no external API cost.

---

## 6. ADR 006: Direct-to-DB Signal Insertion (Bypass BullMQ)

### Context

In early deployment, BullMQ workers may not be running. When collectors insert into `raw_events` and enqueue `aiClassification` jobs, if the worker isn't listening, signals are never created.

### Decision

Both `gnews-collector.ts` and `gdelt-collector.ts` now **classify and insert signals directly** to Supabase, bypassing the BullMQ queue entirely.

### Rationale

- **Simpler Runtime**: No dependency on Redis being available for basic ingestion.
- **Works Locally**: Developers can run a single cron trigger and immediately see signals in the DB.
- **Deduplication**: Signal dedup is handled by checking `external_id` in `raw_events` before classification.

---

## 7. ADR 007: RSS Real-Time Collector & Strict Word-Boundary Ingestion

### Context

GNews API free tier caches articles with a 12-hour lag, serving stale news despite workers running every 15 minutes. Additionally, simple substring keyword filters (`"war"`) produced false positives from historical or benign articles (e.g., _"1970 anti-war protests"_, _"tug-of-war"_).

> Updated 2026-10-07: news ingestion now runs every 30 minutes (INGESTION_INTERVAL_CRON)

### Decision

1. Introduce a dedicated RSS Collector (`apps/backend/src/workers/rss-collector.ts`) fetching live feeds from Reuters, BBC World, Al Jazeera, and The Guardian without API keys or rate limits.
2. Upgrade `isRelevantEvent` across collectors and inline auto-ingest to enforce **regex word-boundary matching** (`\bwar\b`, `\boil\b`, `\bgas\b`) and hard exclusions for historic year ranges (`1970`–`2005`).
3. Limit the web signal feed (`/api/signals`) to a **24-hour `event_date` window** sorted by publication timestamp `event_date DESC`.

### Rationale

- **Sub-Hour Freshness**: Wire RSS feeds provide breaking news within minutes (<1h), overcoming third-party API cache delays.
- **Zero API Costs**: RSS feeds require no authentication keys or paid subscriptions.
- **Signal Precision**: Regex word-boundary filtering ensures only true geopolitical/military/economic events reach severity 8–9.

---

## 8. ADR 008: Rate Limiter — Periodic Reconciliation, Not Local-Only or Per-Request

### Context

`apps/web/lib/ratelimit.ts` guards 4 routes against abuse using Upstash as the cross-instance source of truth. A prior pass added an in-memory local bucket meant to cut Upstash REST calls, but the logic was backwards — it only skipped Upstash once a key was *already over* its limit, so normal traffic (the common case) round-tripped externally on every request, contributing to the 2026-08-19 quota-exhaustion incident (`14_CHANGELOG.md` v0.24.0). Two honest options existed to fix this: accept a stated amount of under-enforcement from a purely local-only bucket, or keep Upstash as authoritative via periodic touches. `apps/web` runs as multiple Vercel serverless instances with no shared memory, so a purely local bucket would under-count a single client's true request rate once traffic spans instances/regions.

### Decision

**Periodic reconciliation, not accepted under-enforcement.** Each rate-limit key is resolved from local memory alone unless it's within 20% of its limit or hasn't consulted Upstash in the last 10 requests or 5 seconds (whichever comes first) — sub-linear in request volume (roughly 1 Upstash touch per ~10 requests per key under normal load), not the two rejected extremes of "1 call per request" (the pre-fix bug) or "0 calls ever" (would silently under-enforce at scale).

### Rationale

- **Correctness under the case that matters**: a key split evenly across several instances could look "well under limit" on each instance individually while being over limit in aggregate — the near-limit check (always reconcile above 80% of the local count) catches exactly this case before it matters, rather than after.
- **Cost stays bounded as traffic grows**: reconcile frequency is capped per key regardless of request volume, so Upstash command usage grows sub-linearly with user count instead of 1:1.
- **Known gap, explicitly accepted**: between reconcile touches, a key could locally under-count relative to its true cross-instance total by up to ~10 requests or 5 seconds' worth of traffic — acceptable for abuse *prevention* (the goal is stopping sustained hammering, not exact-request accounting), not acceptable to silently ignore, which is why it's written down here rather than left implicit in the code.

---

## 9. ADR 009: Dedicated Implicit-Flow Clients for Email-Delivered Auth Links

### Context

The shared browser Supabase client (`lib/supabase.ts`, via `@supabase/ssr`'s `createBrowserClient`) hardcodes `flowType: "pkce"`, which can't be overridden through options. PKCE requires the `code_verifier` generated by whichever browser *requested* the flow to still be present in that same browser's storage when the link is later opened — which breaks routinely for email-delivered links, since they're commonly opened in a different browser/device/in-app browser (Gmail app, WhatsApp link preview, a different device entirely) than the one that initiated the request. This affects two flows: password recovery (`resetPasswordForEmail`) and signup confirmation (`signUp`'s `emailRedirectTo`).

An initial fix (2026-08-18) addressed this with a page-scoped implicit-flow client inlined directly into `reset-password/page.tsx` — but left `forgot-password/page.tsx` (the *sender*) on the shared PKCE client, a real mismatch: whichever flow type the sending client used is what GoTrue embeds in the emailed link, so sender and receiver must agree.

### Decision

Two small dedicated clients, each shared between a flow's sender and receiver:
- `lib/supabase-recovery.ts` → `getSupabaseRecoveryClient()`, used by both `forgot-password/page.tsx` and `reset-password/page.tsx`.
- `lib/supabase-email-auth.ts` → `getSupabaseEmailAuthClient()`, used by `signup/page.tsx`, `confirm/page.tsx`, `VerifyClient.tsx`'s resend action, and `login/page.tsx`'s "resend confirmation" action.

Both are configured `flowType: "implicit", detectSessionInUrl: true, persistSession: true`, and both bridge the resulting session into the shared cookie-based client (`setSession()` with the implicit client's tokens) so the very next request is recognized as authenticated by middleware/SSR — the confirmed session otherwise lives only in the implicit client's own `localStorage`, invisible to the cookie-based auth check everything else relies on.

### Rationale

- **Correctness over convenience**: self-contained tokens in the link itself (implicit flow) tolerate any browser opening the link; PKCE's verifier-in-storage requirement doesn't survive a cross-browser open, which is the common case for email links, not an edge case.
- **One client per flow, not one client per page**: sender and receiver must use the same flow-type client or the mismatch bug (fixed 2026-08-19) recurs — sharing one client per flow is what makes that invariant checkable instead of implicit.
- **Shared client (`lib/supabase.ts`) deliberately left untouched**: OAuth and the general dashboard session are handled server-side via `/auth/callback` and don't depend on the browser client's `flowType`, so widening the shared client's config isn't needed and would be a larger blast-radius change than this problem requires.

---

## 10. ADR 010: Post-Classification Cross-Source Signal Merge

### Context

A cost-scaling audit (2026-08-19, done before funding real Anthropic credits) found that GNews, GDELT, and RSS each build their own `external_id` per source, so the same real-world event covered by multiple outlets produces multiple separate `signals` rows and multiple separate Claude calls for what's really one event — confirmed live against production data (120 exact-duplicate-text signal pairs in a 500-row sample), worse for high-severity stories that naturally get picked up by more outlets.

An earlier version of this design proposed skipping the Haiku classification call entirely on a pre-classification title-text match. **That design was explicitly rejected.** Skipping classification risks silently suppressing a genuinely distinct event if the match heuristic is wrong, with no error or log to catch it — for a product whose value proposition is "the most recent, most accurate signal," an invisible dropped signal is a worse business outcome than the cost being optimized away. It also freezes severity at whatever the first source produced: a real escalation (death toll rises, market reacts) covered by a second source would never update the existing signal — the opposite of what paying users need from a signal that's supposed to track a live situation.

### Decision

**Classification never gets skipped, ever.** `classifyEvent()` (Haiku) still runs on every article that passes the existing per-source `external_id` dedup check, unchanged, in all 3 live collectors. Only the expensive Sonnet briefing call may be skipped, and only *after* independent classification confirms two articles plausibly describe the same event.

The new step (`apps/backend/src/workers/signal-merge.ts`, `insertOrMergeSignal()`) runs after classification returns, using its structured output — not raw article text:
- **Match candidates**: recent `signals` (±8h window on `event_date`, the article's real publish time, not our ingestion time — chosen so GNews's ~12h ingestion-side cache lag doesn't force a wider window) with the same `region` (exact match; skipped entirely when region is missing/"global" — too broad a bucket to be a useful signal, confirmed live as the single largest region bucket mixing unrelated stories).
- **Similarity**: Jaccard token-overlap on `classification.summary`, threshold 0.33 (lowered from the original 0.55 on 2026-09-25 — see `SIMILARITY_THRESHOLD` in `signal-merge.ts`; the original value missed real duplicates like the Iranian oil tanker strikes and the Marine-in-Russia release, which scored 0.38–0.55 and never merged) — sitting above the zone where same-region pairs start looking like genuinely different developments of an evolving story rather than the same event.
- **No match** → insert new signal exactly as before, existing `severity >= 7` Sonnet gate unchanged.
- **Match, new severity <= existing** → duplicate: append `raw_event_ids`, increment `sources_count`, reuse existing `ai_analysis`, skip Sonnet entirely.
- **Match, new severity > existing** → escalation: update `severity`, append `raw_event_ids`, increment `sources_count`, regenerate the Sonnet briefing (gated on the *new* severity crossing >=7, same rule as everywhere else — an explicit judgment call, since the task spec was ambiguous on whether regeneration should be unconditional).
- Every merge/escalation decision is logged distinctly (`[SIGNAL-MERGE:duplicate]` / `[SIGNAL-MERGE:escalation]`) with the matched signal id, similarity score, and time delta, so real decisions are greppable and spot-checkable after shipping.

### Rationale

- **Bias toward not merging when uncertain, by design**: a missed duplicate costs one extra Sonnet call (a few cents); a wrongful merge or a missed escalation costs the user real information. The 0.33 similarity threshold (lowered from 0.55 on 2026-09-25), the 8h window, and the exact (not fuzzy) region match were all chosen on the conservative side of that tradeoff, backed by a real backtest rather than picked blind.
- **Structured classification output is a higher-confidence match signal than raw article text** — comparing two independent AI classifications of the same event (region, severity, a paraphrased summary) is far less noisy than comparing raw, differently-styled headlines across outlets.
- **Escalation handling is the reason classification can never be skipped**: a design that skips classification on a text match can never know a second article represents a worse outcome than the first. This design always knows, because it always classifies first.
- **Not extended to `reconciliation.ts`** — deliberately scoped to the 3 live collectors only; the orphan-recovery job still inserts signals the old way, a small residual gap (rare, capped at 200/run) rather than an oversight.
- **Does not re-dispatch alerts on escalation** — an escalated signal crossing a `min_severity` threshold arguably deserves a fresh alert, but that's a separate product decision (risk of duplicate-notifying already-alerted users) not decided unilaterally here.
> ⚠️ UPDATED 2026-08-19 (Prompt J.6, commit `4421205`) — Founder decided this, resolving the open question above: escalations now DO re-dispatch, gated to avoid spam. Fires when the new severity crosses >=7 for the first time, or jumps >=2 points in one update (even already above 7, e.g. 7→9) — a plain refinement like 7→8 does not re-alert. Reuses `dispatchAlertsForSignal` (extended with an optional escalation-context parameter that only changes the outgoing message framing to a distinct "UPDATED: severity X → Y" — the original new-signal template and every other call site are byte-unchanged) rather than a parallel send path. Idempotency: no new table/flag — relies on the same "called at most once per triggering DB write" guarantee the original new-signal dispatch already had; the pre-update severity is read once and compared, so a given real jump can only ever be classified as crossing the threshold once. Live-verified against real DB rows: small escalation → no re-alert; threshold-crossing escalation → exactly one re-alert, distinct template confirmed; duplicate/new-signal paths unaffected. Logged distinctly (`[SIGNAL-MERGE:escalation-realerted]` vs. plain `[SIGNAL-MERGE:escalation]`).

---

## 11. ADR 011: Validation-Before-Build Discipline

### Context

Desk research (competitor analysis, market sizing, persona modelling) had been accumulating faster than any real-world contact with the people the product is for. The unsourced-TAM-figure incident corrected in the same pass that added this ADR (see ADR 012) is a concrete example of the failure mode: a precise-looking number circulated through the canonical doc tree for weeks because nobody had a checkable source and nobody had talked to the segment it described.

### Decision

No further engineering phase beyond current in-flight work starts without a real-world validation checkpoint first — real user interviews, a real (even manual) paywall test, and/or a distribution test in a community the target user already lives in. Desk research informs *what* to test; it does not substitute for testing.

### Rationale

- **Cost asymmetry**: a validation checkpoint costs days; a wrong build bet costs weeks.
- **The failure mode is already on the record**: ADR 012 exists because a market claim went unchallenged for lack of any real-world contact — validation-before-build is the general form of that fix.
- **Scope**: applies to *new* phases, not to finishing work already underway.
> ⚠️ UPDATED 2026-09-07 — Checkpoint CLEARED. Closed via desk research (Perplexity/Grok transcripts reviewed directly, plus independent web verification) rather than the live interviews or manual paywall test this ADR originally called for: #77 (10-15 live interviews) retired as scoped; #78 (manual Stripe test) deprioritized behind real free-tier traction rather than run now; #91 (distribution test) substituted with independent research, no personal outreach; #92 (concierge digest test) dropped as a pre-build gate, with the digest now built and correctable against real post-launch usage instead. Cleared on desk research plus a founder-confirmed free-first launch strategy (no payment method added until real free-tier traction is observed) — not on the validation methods originally specified above. See `docs/brain/LIVE_TODO.md` for the full decision log.

---

## 12. ADR 012: No Unsourced Precision in Market-Sizing or User-Population Claims

### Context

`docs/claude_project/00_PROJECT.md` and `02_BUSINESS.md` carried per-segment buyer-population figures ("2.5M+ active retail derivatives traders", "800K import/export SMBs", "50K quant/algo builders") and TAM figures derived from them. Independent research (2026-08-30) could not trace three of the four to any named, checkable source — no regulator, exchange body, or trade association publishes a global count for these segments.

### Decision

No market-sizing or user-population number is used in external-facing material unless it traces to a named, checkable source, or is presented as an explicit range with the uncertainty stated. Where no real number exists, say so rather than estimating a precise-looking one. The figures above were removed — not replaced with a new estimate — in the same pass that recorded this ADR.

### Rationale

- Presenting fabricated precision to an investor is a worse outcome than admitting the number isn't known.
- This is low-effort, fixable discipline — the cost is a sentence of honesty, not a research programme.
- Consistent with the project's standing "never fabricate data in the UI" rule, extended to strategy docs.

### Cross-tree mapping

Recorded as **D16** in `docs/claude_project/10_DECISIONS.md` (that file uses `D#` numbering; this file uses `ADR 0##`). Same decision.

---

## 13. ADR 013: Forex/Equity Asset-Class Expansion — Evaluation Status, Not Commitment

### Context

Extending BBR's signal schema and product surface to forex and equity swing/day-traders has been discussed as a way to widen the addressable market. The schema extension is architecturally cheap if bundled with already-planned personalization work.

### Decision

Forex and equity swing/day-trader expansion is a scoped, prompt-ready, evaluation-stage initiative — **not an approved roadmap commitment**. It is gated behind the ADR 011 validation checkpoint (real conversations with real forex/equity traders specifically) before any schema or product work begins. Crypto expansion is not being reconsidered (remains out of scope per `09_BACKLOG.md`).

### Rationale

- The schema extension is cheap if bundled with planned personalization work, but not validated enough to build blind.
- Keeping it explicitly "evaluation-stage" prevents it drifting into roadmap docs as a commitment — the framing error ADR 012 addresses for market size, applied to roadmap.

**Superseded in practice by ADR 034 (no equities).**

### Cross-tree mapping

Recorded as **D17** in `docs/claude_project/10_DECISIONS.md`.
> ⚠️ UPDATED 2026-09-07 — Forex gate confirmed SOFTENED: forex only, not equity. Based on desk research (Perplexity/Grok transcripts plus an independently-verified live ForexFactory thread), not customer interviews. The ADR 011 validation checkpoint was cleared via desk research generally (see that ADR's amendment); this decision applies that clearance specifically to forex. Schema/product work for forex may now proceed (#87, forex taxonomy expansion). Equity swing/day-trader expansion remains evaluation-stage and gated as before — no comparable desk-research signal has been produced for that segment specifically. Crypto remains out of scope, unchanged.
> ⚠️ UPDATED 2026-09-09 — #87 forex taxonomy now **fully shipped** (all 3 phases): **phase 1** (schema `signals.currency_pair_impacts` + classifier + forex price sync, `a15e2fd`), **phase 1B** (wired into the live signal-creation paths, `abb2004`), **phase 2** (`user_preferences.forex_pairs` into onboarding + `/api/signals?personalized=true` + `/watchlist`, `55df380`), and **phase 3** (`alert_rules.forex_pairs` + dispatcher/digest forex matching + Alerts UI multi-select, `a102e68` — verified with a real forex-only Telegram alert). Equity still gated — unchanged (ADR 013 / D17). Full record: `14_CHANGELOG.md` v0.36.0–v0.36.3, `LIVE_TODO.md` (#87).

---

## 14. ADR 014: No Features Requiring Government Permission or Difficult Third-Party Platform Approval

### Context

Several proposed channels and features depend on a slow, opaque external approval process before BBR can ship or even test them — Meta Business Verification (business-registration docs submitted for Meta review, 1–2+ week turnaround, sometimes stuck for weeks with no response), Google sensitive-scope OAuth review, TikTok Content Posting API audits, Pinterest Standard Access, and the like. These gates put a third party's queue and legal-review posture on BBR's critical path, and carry their own rejection/restriction risks.

### Decision

BBR does not build features that require government permission or a difficult third-party platform approval process (Meta Business Verification, Google sensitive-scope OAuth, TikTok/Pinterest API audits, etc.). BBR is a global company deliberately avoiding regulatory/legal entanglement. Additionally: BBR never collects or stores payment information directly — only through a hosted processor (Stripe Checkout / Payment Links); and BBR never gives financial or trading advice. Confirmed 2026-09-07.

### Direct consequence — #85 (WhatsApp alert channel) is KILLED, not paused

#85 (WhatsApp alerts via the Meta Cloud API) required Meta Business Verification, which is exactly the "difficult permission" category this decision rules out. It is **killed**, not deferred — see `docs/brain/LIVE_TODO.md` for the preserved planning/cost/risk context so it can be resumed later without re-researching from scratch. Independently, WhatsApp was already the weakest-evidenced of BBR's three candidate notification channels for its researched (Western-trader-weighted) audience — Telegram/Discord dominate there; WhatsApp's edge only showed in India-specific data, and BBR separately decided not to pursue India as a distinct go-to-market push. It is a lower-confidence bet that also fails the new gate, not a strong bet sacrificed to policy.

The Social Auto-Poster spec (docs 34–37 references) and #93 (richfeed) fall under the same policy: their blockers (Meta Advanced Access, TikTok Content Posting API audit, Pinterest Standard Access) are all difficult-approval gates. Combined with the founder's confirmation that richfeed is his own separate India-focused social-distribution project (not BBR engineering scope), neither is picked up by BBR going forward.

### Cross-tree mapping

Recorded as **D18** in `docs/claude_project/10_DECISIONS.md`.

---

## 15. Architectural Assumptions & Future Risks

1. **Third-Party API & RSS Feed Availability**: System relies on GNews, GDELT, RSS endpoints, Yahoo Finance uptime.
2. **Anthropic API Credits**: Production requires Anthropic credits. Heuristic fallback covers outages but quality is lower.
3. **GNews Free Tier**: 10 articles / 15 min = 960 articles/day. Upgrade if more volume is needed.
4. **GDELT Reliability**: GDELT v2/doc/doc API is academic infrastructure; occasional slow responses are expected.
5. **Map Rendering Choice**: To avoid Mapbox account/token dependencies and ensure out-of-the-box functionality, the web client uses **MapLibre GL** with OpenStreetMap raster tiles. This preserves GIS features (heatmap, clustering) while removing reliance on Mapbox tier limits.

---

## 16. ADR 015: "Established Research Company" Positioning — Never Reveal Data-History Recency

### Context
BBR's real signal/data history is young relative to institutional competitors (Kpler,
GeoQuant, Predata) who lean on years of track record. The founder wants BBR's product copy,
UI, and methodology pages to present it as an established research company everywhere,
without stating or implying how recently real data collection began.

### Decision
Product copy, UI, and methodology/about pages must never state or imply how recently BBR's
real data history began. This is a framing/emphasis rule, not license to fabricate: it does
NOT relax ADR 012 (no unsourced precision in market-sizing/user-population claims) or the
"build it before you claim it" discipline already applied to #128 (human-review trust layer)
— any specific, checkable claim (an accuracy percentage, a "reviewed by our team" line) still
has to be real and built before it's stated. This decision only governs how BBR frames its
own age/history, not what functional claims it's allowed to make.

### Rationale
- Institutional competitors compete partly on tenure/track record — BBR's product quality
  doesn't require volunteering a young-company narrative nobody asked about.
- Same logic as the existing global-positioning rule (no India-specific framing), applied to
  company age instead of geography.
- Explicitly bounded so it can't be misused to justify a false claim.

### Cross-tree mapping
Recorded as **D19** in `docs/claude_project/10_DECISIONS.md`.

---

## 17. ADR 016: Heuristic Classifier Severity Hard-Capped at 6

### Context
Direct production investigation 2026-09-12 (live query against `evavcgfmemwryggdkjmx`)
confirmed `ClaudeService.heuristicClassify()` — the keyword-regex fallback used whenever a
real Claude classification call fails or is unavailable — was assigning severities 7/8/9 on
bare keyword matches with no judgment about actual relevance. Two confirmed real false
positives: signal `37e6c146-4189-4b96-be45-ad01ccaea016` ("Public comment open on
environment study for proposed $1.1B military radar sites in Oregon", an unrelated local
infrastructure story) scored severity 8 purely on the word "military"; signal
`5e3b9c09-99ad-4959-88e2-dcc90c2bb629` ("9/11 in the Navy: I went to war, but never got off
the boat", a personal memoir) scored severity 9 purely on the word "war". Both carry
confidence 0.76 — a value only the heuristic path's `dynamicConfidence` formula can produce,
confirming these are heuristic, not real Claude, outputs. `AGENTS.md`'s known-open-items list
already flags Anthropic API credit as low, meaning the heuristic path is currently covering a
meaningful share of live traffic, not a rare edge case.

### Decision
`heuristicClassify()`'s severity output is hard-capped at 6 (`severity = Math.min(severity, 6)`,
applied after the existing keyword-tier logic). Severity 7, 8, and 9 (the tiers that drive
`is_breaking`, cross the re-alert threshold in `signal-merge.ts`, and read as "urgent" in the
UI) can now only ever come from a real, successful Claude classification. A new
`signals.classification_method` column (`'claude'` | `'heuristic'`, migration
`20260912000000_signals_classification_method.sql`) records which path produced each row
going forward, so this can be audited and so the frontend can eventually show an
"auto-classified, unverified" indicator on heuristic rows. Historical rows are backfilled
best-effort by a separate `classification_method_inferred` boolean (confidence-pattern
match only — not an authoritative record of the original classification).

### Rationale
- A bare keyword hit is not evidence of a real high-severity geopolitical/market event — the
  two examples above are not edge cases, they're the predictable failure mode of any
  keyword-only classifier once it's asked to also assign a severity, not just detect topic.
- The heuristic path already exists as a documented degrade-not-block decision (ADR 005); this
  does not reverse that decision, it bounds its ceiling so a keyword-only guess can't produce
  the same "urgent/breaking" signal quality a real Claude read is expected to provide.
- Distinguishing `classification_method` going forward (rather than only capping severity)
  makes the degradation visible and auditable instead of silent — the exact gap this session
  also closed for Claude/Anthropic health via `service_health_events` (see `AGENTS.md`
  known-open-items and `08_CURRENT_STATUS.md`).

### Cross-tree mapping
Recorded as **D20** in `docs/claude_project/10_DECISIONS.md`.

---

## 18. ADR 017: Per-Signal Chat Is Grounded Generation + Two-Rule Prompt (#111)

### Context
#111 adds follow-up chat on `/events/[id]`. A later engineer may assume that means embeddings, a vector index, and multi-document retrieval. The relevant row is already identified by the URL. Chat also sits closer to personalized-advice regulation than a static briefing does.

### Decision
`chatAboutSignal()` is grounded generation: the signal's own stored fields are injected into the prompt. No retrieval pipeline. Two independent system-prompt rules: (1) #103 buy/sell prohibition, copied verbatim from `generateAnalysis()`; (2) refuse questions shaped as advice about the user's own position/portfolio, with a fixed redirect and no partial answer. Do not grow this into multi-signal retrieval.

### Rationale
- There is no "which document?" search problem. RAG here is the wrong architecture.
- A real "has this happened before?" feature would be a different product (not yet planned). The HISTORICAL tab is a structured query, not this chat.
- Rule 1 is #103's compliance discipline on a new surface — keep the wording in lockstep with the briefing prompt.
- Rule 2 is the publishers' exclusion boundary: general/impersonal content stays outside investment-adviser regulation; answering one user's specific holdings question does not. Refusal is the design, not a disclaimer after an answer.

### Cross-tree mapping
Recorded as **D21** in `docs/claude_project/10_DECISIONS.md`. Full design: `docs/claude_project/18_AI_ENGINE.md` §3b.

---

## 19. ADR 018: Permanent 48h Outcome Rows, Not Live Recompute (#121)

### Context
The public `/accuracy` page needs a durable predicted-vs-actual record. `commodity_prices` is 90-day retained. #53 backfilled `commodity_impacts` so there was something to score. A first-pass worker (Prompt M, `1cdc95d`) clamped missing forex history to a distant print and fabricated false 'flat' outcomes.

### Decision
Write `signal_outcomes` once, 48h after `event_date`, never recompute live. Exclude `volatile`/`neutral` from headline hit-rate (report separately). Require 20 scored predictions per asset before showing a percentage. Reject price points more than 24h from the target timestamp.

### Rationale
- Live recompute against a 90-day table would silently destroy historical accuracy.
- Fixed horizon is comparable; floating "now" is not.
- `volatile`/`neutral` cannot be scored true/false against a single actual direction.
- Small-n percentages mislead more than they inform.
- Closest-row ≠ observed-near-event. Quote from `1cdc95d`: "legacy pre-#87 EURUSD/USDRUB commodity_impacts entries (no forex price history before 2026-09-09) were clamping to a distant price and fabricating false 'flat' outcomes."

### Cross-tree mapping
Recorded as **D22** in `docs/claude_project/10_DECISIONS.md`. Full methodology: `docs/claude_project/17_SIGNAL_ENGINE.md` §7. Related: #53, #115.

> ⚠️ UPDATED 2026-09-13 (#144) — worker also writes 1h / 4h / 24h. Public headline stays 48h. Do not blend horizons.
>
> Updated 2026-11-07 (`1010e80`) — the public page and `GET /v1/accuracy` now return 1h, 4h, 24h, and 48h separately. They are not blended. See "Public accuracy page shows each stored horizon" in this file.

---

## 20. ADR 019: Dual Anthropic Daily Budgets + Chat Email Allowlist (#111)

### Context
#111 is the first user-triggered Anthropic path. Ingestion cost does not scale with signups; chat cost does. A single shared dollar cap would let a busy news day block paying chat users, or the reverse. The existing plan-tier gate is a no-op today (signups hardcode `pro`). A Sep 11 Haiku spike was the #53 backfill, not a leak — but chat still needed a real ceiling before either the remainder backfill or chat promotion.

### Decision
Track two UTC-day ceilings inside the shared functions: `ANTHROPIC_DAILY_BUDGET_USD_INGESTION` (classifyEvent / generateAnalysis) and `ANTHROPIC_DAILY_BUDGET_USD_CHAT` (chatAboutSignal + relevance Haiku). Default $2 each if unset. Gate chat with `CHAT_ALLOWED_EMAILS` (fail closed if unset) and a distinct `403 chat_early_access_only` — leave the plan-tier check in place, do not fix "everyone is pro" here. Chat daily counter fails closed; add a 5/5min burst limit. Cheap relevance pre-check before Sonnet. Cite only handed source URLs. Log `[ANTHROPIC BUDGET]` at 50%/90%; email `ADMIN_EMAILS` at chat 50%. Never live-test this path against Anthropic from Cursor.

### Rationale
- Ingestion is news-volume-driven. A small flat cap is correct indefinitely.
- Chat must grow with real allowlisted users; the number is an env var, not a code change.
- Fail-closed cost gates: a false block is cheaper than an unmetered bypass.
- The email allowlist sidesteps the unreliable plan-tier system until #84 billing exists.

### Cross-tree mapping
Recorded as **D23** in `docs/claude_project/10_DECISIONS.md`.

---

## 21. ADR 020: Empty/error copy — never interpolate provider strings (#138)

### Context
#137/#138 found raw internals reaching traders: `"Supabase client not available"`, Upstash `reason`, `{error.message}` on accuracy/metrics/settings, `fallbackReason` codes (`db-error`) on the feed, and Next.js `apiError(500, "db_error", error.message)`.

### Decision
Fixed honest sentences only. `console.error` the technical detail. "Temporarily" only for a real timeout/retry. Empty ≠ error. Actionable GoTrue messages (invalid credentials) may stay. Helpers live in `apps/web/lib/user-error-copy.ts`; BFF routes use `apiErrorLogged()`.

### Rationale
Provider strings are not something a user can act on and they look like a leak. A short voice guide plus the helper is cheaper than rewriting every catch by hand later.

### Cross-tree mapping
Recorded as **D24** in `docs/claude_project/10_DECISIONS.md`.

---

## 22. ADR 021: Materiality gate fail-closed (#141)

### Context
#139: 63% of a 14-day window sat at severity 1–4 with empty impacts because classification had no reject step.

### Decision
`materialityPass` that is not an explicit `true` is `false`. Skip the `signals` insert at all 5 live sites. Do not gate on whether the claim will come true.

### Rationale
Severity ≠ materiality. Fail-closed so a missing field cannot create a desk row.

### Cross-tree mapping
Recorded as **D25** in `docs/claude_project/10_DECISIONS.md`.

---

## 23. ADR 022: Media-impact watchlist is sourced-only (#142)

### Context
#141 hardcoded 7 names. #142 moved them to `media_impact_watchlist`.

### Decision
Sourced rows only. No Saylor / Wood / unsourced names. Elon Musk `markets` empty (BTC not tracked). Unsourced entity names sanitize to null.

### Rationale
The `[Media-Impact]` tag is a sourced historical pattern. An unsourced name would be fabricated authority.

### Cross-tree mapping
Recorded as **D26** in `docs/claude_project/10_DECISIONS.md`.

---

## 24. ADR 023: Test/demo accounts never enter real usage numbers (#146)

### Context
Prospect testers need pre-confirmed logins. Those accounts must not inflate founder-console or investor-facing user counts.

### Decision
`profiles.is_test_account` is the only source of truth. Filter it out of every real-user aggregate (`admin_usage_metrics()`, digest eligibility, and any future count). Do not turn Confirm Email off globally. Do not store this flag in `user_metadata`.

### Rationale
Admin `email_confirm: true` is per-account. A global confirm-email off switch would weaken real signup. Client-editable metadata could self-flag and hide a real user from metrics.

### Cross-tree mapping
Recorded as **D27** in `docs/claude_project/10_DECISIONS.md`.

## 25. ADR 024: Mobile-first responsive baseline — 360px floor, phone is the base style (#186)

### Context

BBR was built desktop-only with a mobile shell bolted on. Audited 2026-09-23: only **19 of 81** `.tsx` files under `apps/web/app` + `apps/web/components` carried any breakpoint prefix (`2xl:` used zero times); **328** hardcoded arbitrary font sizes were below 12px; auth form inputs computed to 14px; `/accuracy` and `/status` overflowed a 360px viewport by 111px and 117px; `/alerts` overflowed 335px; and `/map` rendered 0% map on a phone because two `w-80` overlay panels occlude the viewport. The app shell itself (off-canvas sidebar at `md`, correct viewport meta) was already correct and is not the problem.

### Decision

1. **360px is the design floor**, not 375px. Test matrix: 360 / 390 / 414 / 768 / 1024.
2. **Base styles are the phone; breakpoint prefixes add desktop.** Never the reverse.
3. **Form fields render at 16px or larger under 768px** — enforced globally by a single `@media (max-width:767px)` rule in `apps/web/app/globals.css`. That rule uses `!important` deliberately, because the auth pages apply `fontSize` through inline style objects that outrank normal stylesheet declarations.
4. **No rendered text below 12px on phone widths.** Pattern: `text-[12px] md:text-[Npx]`.
5. **Tables scroll, never clip.** `overflow-x-auto` wrapper required; no ancestor `overflow-hidden` on the horizontal axis.

Tailwind default breakpoints are settled — do not add custom `screens`.

### Rationale

360px covers two of the top six real worldwide mobile resolutions (~12.4% combined); clearing 360 clears 390/393/414. The 16px input rule is documented Mobile Safari behavior — below it, focusing a field zooms the viewport and leaves the page off-centre; this is a technical constraint, not a preference. The 12px floor is explicitly a **product-quality judgement and not a standard**: WCAG sets no minimum font size (1.4.4 requires only 200% resize without loss of content or function). It is adopted because 328 uses of 8–11px type was the single most visible reason the site felt unusable on a phone, on a product whose pitch is research credibility. Keeping Tailwind's defaults avoids re-reasoning every existing responsive utility for no benefit and real regression risk — and the sidebar already breaks at `md` (768), which is the correct place.

### Cross-tree mapping

Recorded as **D28** in `docs/claude_project/10_DECISIONS.md`.

## 26. ADR 025: Stitch mobile mocks are layout references only — never copy their strings (#186)

### Context

`docs/stitch_mobile/` (commit `d10626b`, 15 screen folders + `tactical_intelligence_terminal/DESIGN.md`) provides Stitch-generated mobile mockups intended as reference for the #186 responsive rework. Read and cross-checked against live code 2026-09-23. Palette is token-identical to `apps/web/tailwind.config.ts` / `globals.css`: `surface-container-lowest #0E0E0E`, `surface #131313`, `surface-container #201F1F`, `surface-container-high #2A2A2A`, `primary #6FFBBE`, `on-surface #E5E2E1`, `outline-variant #3C4A42` all confirmed matching. One typo found: DESIGN.md §5 gives `primary-container` as `#4EDE93`; the live token is `#4EDEA3` — live wins.

The mocks were generated from a pre-cleanup snapshot. Of 11 fabricated strings checked against current `apps/web` source, 10 are confirmed **absent** (removed by `4651f6c` and the same-day copy-integrity/ACLED-honesty commits): `GENESIS-X_V4`, `Processing 15 years of…`, the fixed 71% `accuracyPct`, `Sub-second synthesis of geopolitical volatility pulses`, `40-Year Intel Archive`, `Encrypted Support`, `Beacon Stream`, `ESTABLISH INTEL LINK`, `AUTHORIZE FULL ACCESS`, and ACLED presented as an active source. The mocks further introduce content never true in this product: explicit price targets (`$99.66 → $102.44`), a `BULLISH SPIKE` directional call, invented infrastructure metrics (per-screen latency figures, `99.82% SLA`, `2.1% packet loss`, a Frankfurt DC-02 failover node — the real stack is Vercel + Railway), untracked commodities (rare earths, freight insurance, vessel tracking — outside the approved asset allowlist), `SENTINEL AI SYNTHESIS` / `AUTONOMOUS AGENT ACTIVE` AI branding, and a military-operator register (`SECURITY CLEARANCE: TIER-1 STRATEGIC`, `CALL-SIGN`, `TACTICAL COMMS ADDRESS`, `.mil` placeholder emails, footer branding itself as `GEOSIGNAL PRO TACTICAL COMMAND SYSTEM` — not even this product's name).

### Decision

Treat `docs/stitch_mobile/` as a **layout and geometry reference only.** Implementation takes structure (spacing, panel/sheet arrangement, icon choices, component composition) from the mocks; copy, numbers, and claims come exclusively from live code and real APIs. No string from any `code.html` is copied into the product verbatim.

Also decided in the same pass: drop the `ALPHA` badge (does not reflect current status); keep the terminal-atmosphere copy (`NODE: BB-ALPHA-09`-style, mono data, status chrome — serves the "Bloomberg-grade" pitch) but drop the military-roleplay copy listed above, everywhere; mobile bottom tab bar is **FEED / MAP / ALERTS / WATCHLIST / MORE**, promoting ALERTS over the mock's WATCHLIST/BACKTEST ordering because it carries a live unread-count badge that would otherwise have no mobile surface.

### Rationale

Stitch has no visibility into this project's data-honesty history — it designs from whatever screenshots it receives and cannot know which claims were already retracted for being false. The visual system itself (color, type, elevation-by-tonal-shift, no-line/no-pill rules) is independently verified against shipped tokens and is genuine design value worth keeping. Separating "how" from "what" lets the rework use the validated half without re-litigating "never fabricate data in the UI" (an existing hard rule) on every single screen.

### Cross-tree mapping

Recorded as **D29** in `docs/claude_project/10_DECISIONS.md`.

## 27. ADR 026: Mobile UI verification requires real screenshots + a nested-overflow check — neither alone is sufficient (#186)

### Context

Every #186 phase through PHASE 61 verified mobile layouts using only `document.documentElement.scrollWidth - clientWidth`. On 2026-09-23 the founder reported still seeing horizontal-scroll issues on pages already marked "0px overflow, verified." Investigation (PHASE 63) found the real gap: any container using `overflow-y-auto` (the main content wrapper on most dashboard-layout pages: `/dashboard`, `/settings`, `/backtesting`, `/watchlist`, `/watchlist/[symbol]`, `/events/[id]`, `/map`) auto-computes `overflow-x: auto` on itself too, per the CSS Overflow spec ("if one axis is set to something other than visible, the other is forced to auto rather than left ambiguous"). That creates a second, invisible, independently-scrollable region nested inside the page that never shows up in the document-level number — real content can overflow it by 100+ px while the page reports a clean 0.

A second, separate gap surfaced immediately after: PHASE 63 fixed `/dashboard`'s nested overflow (headline got `min-w-0 truncate`), and the fix was correctly verified as non-overflowing — but a side-by-side screenshot against the Stitch mock showed the result was visually useless: headlines truncated to ~8–10 characters ("North Kore...", "Deal or destr..."). Applying the same harder look to `/alerts` and `/calendar` — pages previously verified "fine" — found two more instances of the identical failure: an alert rule's configured name truncating to "News ...", and the economic calendar's event table showing Date/Time/Country by default with the event name itself (the 4th column) scrolled off-screen, requiring a swipe to discover what an event even is.

### Decision

Two standing additions to mobile UI verification, both required for every #186 phase and any future mobile work:

1. **Check nested overflow, not just the document.** Walk the DOM for any element with computed `overflow-x: auto`/`scroll` whose own `el.scrollWidth > el.clientWidth`, in addition to the document-level check.
2. **Inspect a real rendered screenshot before calling anything "done."** A passing size/overflow check proves nothing is clipped or scrolling invisibly — it does not prove the screen is legible. Truncated headlines, tables with their most important column scrolled off by default, and similarly "technically fine, actually useless" layouts only show up by looking.

### Rationale

Both gaps share one root cause: treating "does not overflow" as equivalent to "is usable." An element can pass every automated width/overflow check and still be illegible. Fixing overflow without checking layout usability is how a bug report gets closed while the actual product gets worse — exactly what happened to `/dashboard` in this pass.

### Cross-tree mapping

Recorded as **D30** in `docs/claude_project/10_DECISIONS.md`.

## 28. ADR 027: No light theme — Day Mode control removed, not built out (Settings > Appearance)

### Context

`app/(dashboard)/settings/page.tsx`'s "Theme Engine" section had two cards: "Trader (Default)" (dark) and "Day Mode" (light), each calling `next-themes`' `setTheme()`. Founder reported clicking "Day Mode" did nothing — `document.documentElement`'s class never changed. Investigation found `useTheme()` was called with no `<ThemeProvider>` ever mounted anywhere in the tree (`app/providers.tsx`, `app/layout.tsx`) — `next-themes` falls back to a stub context (`setTheme` a no-op, `theme` always `undefined`) with no provider, so both `setTheme("light")` and the card's own `theme === "light"` selected-state check were permanently inert. `app/layout.tsx` also hardcodes `<html className="... dark" data-theme="dark">` and an inline `style={{ backgroundColor: "#0e0e0e" }}` on `<body>`, independent of any React state. Deeper problem found on top of that: `globals.css` does have a complete `[data-theme="light"]` CSS-variable block (lines 77-116), but `tailwind.config.ts`'s later "STITCH GENERATED EXACT TOKENS" block redefines the same class names the app actually uses (`bg-surface-container`, `text-on-surface`, `background`, `primary`, etc. — 26/28/1 file hits respectively, plus 21 files with literal `text-white`) as hardcoded hex strings, completely disconnected from those CSS variables. The light-mode CSS variables are dead code; nothing in the app's real markup reads them. Making light mode actually work would mean re-pointing Tailwind color classes across roughly 50 files app-wide, not a settings-page fix.

### Decision

Do not build light mode. Removed the "Day Mode" card entirely; Settings > Appearance now shows a single static, always-selected "Trader (Default)" card with no `useTheme`/`next-themes` dependency. `next-themes` itself is left in place (still used by `components/ui/sonner.tsx`, out of this task's scope) but is no longer imported by the settings page.

### Rationale

Per `CLAUDE.md`'s standing rule against shipping non-functional UI as if real, and its scope-discipline rule (a UI task should not grow into unscoped infra work), a dead control that looks interactive is worse than no control — and building a real light theme is an app-wide design-token rewrite, not a bug fix. Founder confirmed this directly (2026-09-24) rather than defaulting to "build it out."

### Cross-tree mapping

Recorded as **D31** in `docs/claude_project/10_DECISIONS.md`.

---

## 29. ADR 028: `/map`'s full signal dataset stays behind login — no anon RLS policy on `signals`

### Context

Investigating a live "`/map` shows 0 total for every filter" report (2026-09-26) found the actual cause was `proxy.ts`'s `PROTECTED` list missing `/map` (fixed — see `LIVE_TODO.md`), not an RLS gap. The task brief also asked to consider adding an `anon`-role SELECT policy on `signals` as a "safety net," conditional on an existing public-facing signals view to match scope against. One does exist — the homepage (`app/page.tsx`) shows a single curated active signal plus a bare total count to logged-out visitors, via a service-role fallback client, not RLS.

### Decision

Did not add an anon RLS policy on `signals`. `/map` now requires login like every other dashboard-tier page. The homepage's narrow preview (1 signal + a count) is not the same visibility rule as the map's full ~2,961-row, fully-filterable dataset — granting broad `anon` SELECT to match the map's needs would expose the core paid product to logged-out visitors, which is a business/positioning decision, not a bug fix.

### Rationale

Per `CLAUDE.md`'s scope-discipline rule, a task naming a specific symptom ("`/map` shows 0") does not license expanding what's publicly accessible without that being asked for explicitly. If `/map` (or a subset of it) is ever meant to work as a public teaser the way the homepage does, that's a founder call on what exactly should be visible — not something to infer from "an RLS policy would technically fix the zero."

### Cross-tree mapping

Recorded as **D32** in `docs/claude_project/10_DECISIONS.md`.

## 30. ADR 029: Supabase Auth is proxied through a BBR-owned domain — never expose the raw `*.supabase.co` hostname in a user-visible auth flow

### Context

Google's OAuth consent/redirect flow, and any other auth redirect a user sees, showed the raw Supabase project domain (`evavcgfmemwryggdkjmx.supabase.co`) rather than a domain BBR controls — inconsistent with a paid "Bloomberg-grade" intelligence product's positioning, and ties the visible identity of the login flow to infrastructure BBR doesn't own.

### Decision

A Cloudflare Worker (`infra/cloudflare/auth-proxy-worker.js`) sits at `auth.bluebeaconresearch.com` and forwards Supabase REST/Auth/Storage/Realtime traffic to the real project, rewriting the Host header. `apps/web`'s auth-flow clients (browser, server, email-auth, OAuth callback, middleware session check) read the base URL through `lib/supabase-auth-url.ts`, which prefers an optional `NEXT_PUBLIC_SUPABASE_AUTH_URL` and falls back to the raw project URL — so shipping the code changes nothing until that var is actually set, after the proxy is live and the flow is re-verified in preview. The service-role REST client (bypasses RLS) is deliberately excluded and keeps using the raw project URL directly, not routed through the public-facing proxy. **Standing rule going forward: the Worker's CORS allowlist is never a wildcard** — it matches BBR's real production domains plus a regex scoped to this specific Vercel project/team's preview naming pattern, both overridable via Worker environment variables but never opened to `*`, since `Access-Control-Allow-Credentials: true` plus a wildcard origin would let any third-party site relay requests using a visitor's real session cookie.

### Rationale

Matches the existing `rediss://`-not-`redis://` and `window.location.href`-not-`router.push` class of "narrow, permanent infra rule" this file already tracks — a small wrong default here (a wildcard CORS origin on a credentialed auth proxy) is a real security hole, not a style nit. Env-var-gated rollout (rather than switching the URL directly) exists specifically because of the 2026-08-28 auth-path outage recorded elsewhere in this file/`08_CURRENT_STATUS.md`: changes to the auth path have already caused a site-wide incident once, so this one ships inert until the manual Cloudflare/Google/Supabase dashboard steps are independently done and the flow is verified end-to-end in a preview deployment, never flipped on directly in production.

### Cross-tree mapping

Recorded as **D33** in `docs/claude_project/10_DECISIONS.md`.

## 31. ADR 030: Chart-attribution GDELT backfill — historical signals are excluded from new-signal alert dispatch, not hidden from the feed (#207/#228 Phase 2)

### Context

Phase 1 (`cb12e82`/`dc7dc45`) answers "why did this move happen?" only from signals already in BBR's own DB. When that lookup finds nothing, Phase 2 queries GDELT's own historical archive for the clicked asset/window and, for classifier-confirmed-relevant results, writes a real signal through the normal `raw_events` → materiality gate → `signals` path (new `raw_events.source = 'chart-attribution-backfill'`, new `signals.is_backfilled` column). The task spec for this work cited a founder decision in `a planning note that is not in this repo_...md §4` picking between two options for how these retroactively-discovered rows should behave — that file does not exist anywhere in the repo, and no record of the decision was found in this file or `LIVE_TODO.md` (matches a prior pattern of fabricated doc citations in this project — see `project_fabricated_citation_incident` in session memory). Rather than silently guessing, the choice was made live in this session and is recorded here for the first time.

### Decision

A backfilled row (`is_backfilled = true`) behaves exactly like any other signal — it appears in the ordinary feed, in chart attribution, in search — with one exception: it never triggers `dispatchAlertsForSignal` (Telegram/email/Discord "new signal" alerts), whether it lands as a brand-new signal or as an escalation merge into an existing one (`insertOrMergeSignal`'s `isBackfilled` param suppresses both call sites in `signal-merge.ts`; the "new" outcome's dispatch call is simply never made by the caller, `chart-attribution-backfill.service.ts`). `generateSignalAnalysis` (severity ≥ 7 briefing) still runs — that's product enrichment, not a notification.

### Rationale

A user clicking a chart point from three weeks ago and getting a push alert as if it just happened would be actively misleading — the entire point of "new signal" alerts is timeliness. Suppressing dispatch (not suppressing the row itself) keeps the signal honest and useful everywhere else: it still explains the chart move, still counts toward accuracy tracking, still shows up if someone searches for it. This is a narrow, mechanical rule in the same spirit as the `rediss://`/`window.location.href` class of standing infra rules this file tracks, not a business/pricing decision — flagged here per the doc-precedence and decision-recording protocol in `CLAUDE.md` specifically because the task that requested it pointed at a citation that turned out not to exist.

### Cross-tree mapping

Recorded as **D34** in `docs/claude_project/10_DECISIONS.md`.

## 32. ADR 031: Concurrent-session cap defaults to disabled, opt-in via `DEVICE_LIMIT_ENABLED`

### Context

The 2-device concurrent-session cap (`apps/web/lib/session-tracking.ts`, shipped 2026-09-27) was documented as blocked on a migration Claude Code's production-deploy gate had denied. Verifying live via direct SQL during this task found the table already exists in production (`to_regclass('public.user_sessions')` resolves) and is being written to — the migration was applied at some point without the doc trio being updated, so eviction has been live and unconditional this whole time with no way to turn it off short of a code revert.

### Decision

Eviction (the count-at-cap check, deleting the oldest row, any future revoke attempt) is now gated behind `DEVICE_LIMIT_ENABLED`, read the same way `PROJECT_READY` is (`apps/web/lib/flags.ts`), enabled only when the value is exactly `"true"`. Default (unset) is disabled. Session-row insert and the 30-day stale-row cleanup are **not** gated — they keep running either way so device/session counts stay accurate for whenever enforcement is turned back on. No `NEXT_PUBLIC_` variant — the flag is read only in server route handlers, never client code.

### Rationale

The task instructions for this work asked for the parking comment to cite a planning note that is not in this repo — same unverifiable reference already flagged twice before (ADR 030/D34's a planning note that is not in this repo, and the original `LIVE_TODO.md` session-cap entry). Repo-wide `grep`/`git log --all` again found no such doc/ticket; per the standing no-fabricated-citations rule the citation was dropped and the comment instead states the real founder-decision date and the real toggle mechanism. Separately, the task's own premise ("Main app: apps/backend") didn't hold — this feature has no backend code at all, confirmed by grep; the flag was added to `apps/web` instead, in the file and pattern actually in use there.

### Cross-tree mapping

Recorded as **D35** in `docs/claude_project/10_DECISIONS.md`.

## 33. ADR 032: "What would change this assessment" (`invalidation_condition`) is shown on the event detail Analysis tab only — never SignalCard, the dashboard feed, or the quick-view drawer (#216)

### Context

The task instructions for this work cited "a section that is not in this repo" as the source of the "Analysis tab only" scope restriction. The 2026-09-26 feed-ranking note is a real, closed prior task (2026-09-26, feed ranking/skeleton loaders/breadcrumbs/country flags), but every record of it in this repo refers only to "Part A" — no "Part D" appears anywhere (`docs/`, `git log --all`). Matches the same fabricated-citation pattern already flagged in ADR 031 and ADR 030, so the citation was dropped per the standing no-fabricated-citations rule.

### Decision

`classifyEvent()`'s new `invalidationCondition` field (a one-sentence, plain-language statement of what specific reported fact would undercut the event's market-impact read, grounded in the article's own claim, not a generic disclaimer or a probability score) is rendered in exactly one place: a labeled section on `events/[id]/page.tsx`'s Analysis tab (`data-testid="invalidation-condition"`). Not added to `SignalCard.tsx`, the dashboard feed, or `SignalQuickView.tsx`.

### Rationale

The Analysis-tab-only scope stands on its own merits regardless of the unverifiable citation: it's a deep-dive, analyst-briefing-style field (one sentence of reasoning, not a glanceable badge), and the dense card/feed/drawer surfaces have repeatedly had filler trimmed from them (see the 2026-09-26 drawer-trim entry) rather than grown. A second, separate task in this same batch (a point-in-time-integrity audit for the backtesting engine, cited to the same 2026-09-26 planning note) was dropped entirely rather than partially fabricated — see `LIVE_TODO.md` for that finding.

### Cross-tree mapping

Recorded as **D36** in `docs/claude_project/10_DECISIONS.md`.

## 34. ADR 033: Headline-placement severity bonus disabled — kept as a live, zero-value constant, not reverted (founder decision D9, 2026-10-01)

### Context

The `HEADLINE_PLACEMENT_SEVERITY_BONUS` scoring adjustment (shipped `0d0da9a`, same day, not itself recorded as an ADR — the original `LIVE_TODO.md` entry treated it as a bounded, disable-by-constant scoring tweak already covered by its own founder conditions rather than a new standing rule) added a small +1 severity bonus whenever `detectHeadlinePlacement()` judged a story's trigger keywords to be in the headline rather than only the body. A founder-requested verification pass measured this against all 2,993 stored signals: `detectHeadlinePlacement()` reuses `relevance-filter.ts`'s existing `GEOPOLITICAL_KEYWORDS`/`MARKET_FINANCE_KEYWORDS` (~192 keywords, including generic terms like "market", "trade", "business", "bank", "deal", "fund") — broad enough that ~89.5% of titles matched "headline." At that hit rate the bonus was not functioning as a placement signal; it was close to a uniform +1 applied to almost every classification, with real consequences: severity 6→7 crosses the threshold that triggers full briefing generation and alerts, severity 3→4 crosses the feed's severity≥4 visibility floor, and a duplicate article differing only in placement could raise severity above an already-stored value and take `signal-merge.ts`'s escalation branch on a spurious basis.

### Decision

`HEADLINE_PLACEMENT_SEVERITY_BONUS` (`apps/backend/src/services/claude.service.ts`) is set to `0`. `applyHeadlinePlacementBonus()`, the `detectHeadlinePlacement()` call in all three live collectors (`gnews`/`gdelt`/`rss`-collector.ts), and the `[headline-placement] rawEvent=... placement=... bonusApplied=... severity(...)` log line are all left completely unchanged and still execute on every classification — only the bonus's numeric effect is off (`bonusApplied` will read `0`). This keeps the real headline/body/none placement distribution flowing into the logs as data for whatever redesign comes next, rather than losing that signal by reverting the feature outright. Re-enabling requires both: (a) a placement test redesigned so it does not fire on generic geopolitical/market vocabulary, and (b) validating the underlying claim against BBR's own `signal_outcomes` rather than relying on RavenPack's unverified webinar statement about RavenPack's own data.

### Rationale

This is a narrow, disclosed, disable-by-constant scoring correction, not a reversal of the original founder-approved design (bonus-only, never a penalty, fully logged) — that design is sound and stays in place for whenever the underlying detector is fixed. Disabling via the existing constant (already built with exactly this rollback path in mind) rather than removing the feature avoids re-doing the collector wiring and logging infrastructure later, and the logging continuing at bonus=0 is itself useful — it's the dataset a redesigned detector would be validated against.

### Cross-tree mapping

Recorded as **D37** in `docs/claude_project/10_DECISIONS.md`.

## 35. ADR 034: Asset taxonomy extended to USDINR; no equities/stocks (founder decision, Oct 5 2026)

### Context

W7-ASSETS (`b24f88e`) added classifier coverage for COPPER/XAGUSD but left them out of the two user-facing filter lists (`apps/backend/src/routes/commodities.ts`, `apps/web/lib/signal-filters.ts`). This ticket (W7-ASSET-LISTS) closes that gap and, per founder decision Oct 5 (D2a), adds USDINR as a new forex pair across the stack. D2b (no equities, no stocks) was decided in the same pass and stands. MCX turnover mix was cited as background for the decision but is a secondary-source number, not quoted in code.

### Decision

USDINR is a tagged forex pair end-to-end: `claude.service.ts` classifier (`ALLOWED_FOREX_PAIRS` + aliases `USD/INR`/`RUPEE`/`INDIAN RUPEE`/`INR`, plus the live prompt's pair enum), `price-syncer.ts` (`USDINR=X` — verified live via a real `yf.quote()` call returning `regularMarketPrice: 96.2925`, `currency: "INR"`, `marketState: "REGULAR"` before any code was written), `price-history.ts`, `prices.ts`, `apps/web/app/api/prices/route.ts`, `packages/shared/src/constants/commodities.ts` (`FOREX_PAIRS`), and both filter lists above (which also picked up COPPER/XAGUSD in the same pass). Equities/stocks remain out of scope (D2b) — no code path in this change tags anything beyond commodities + forex pairs.

### Rationale

USDINR is real, Yahoo-verified market data with a direct classifier/price-sync/filter pattern already proven out for the other six forex pairs (#87) — extending that same pattern is low-risk and consistent. Equities are explicitly excluded: BBR's positioning is commodities and currency pairs for commodity traders/import-export SMBs/fund analysts, not an equities product.

### Cross-tree mapping

Recorded as **D38** in `docs/claude_project/10_DECISIONS.md`.

## 36. ADR 035: When the daily Anthropic budget is closed, defer — do not classify heuristically. Amends ADR 005 for `budget_closed` and `spend_limit` only (founder decision 2026-10-05)

### Context

ADR 005 established `heuristicClassify()` (fixed keyword-tier severity ladder, capped at 6) as `classifyEvent()`'s fallback whenever a real Claude call can't be made — no client, an API error, bad JSON, a closed ingestion budget, or an Anthropic spend-limit error, all treated the same way. Founder decision 2026-10-05 draws a line through that fallback: the two process-wide "no real classification is possible right now" reasons (`budget_closed`, `spend_limit`) should defer instead of guessing with the heuristic. GDELT returns only its newest 250 articles and RSS keeps only the last 4 hours, so news published while the budget is closed can be lost.

### Decision

`classifyEvent()` (`apps/backend/src/services/claude.service.ts`) now returns `{ deferred: true, deferReason: "budget_closed" | "spend_limit", materialityPass: false, ... }` for those two reasons only, instead of calling `heuristicClassify()`. The 3 live collectors (`gdelt`/`gnews`/`rss-collector.ts`) each call `isAnthropicBudgetAvailable("ingestion")` at the very start of their cycle and, if closed, fetch nothing and write nothing to `raw_events` at all — not even a heuristic-classified row. `reconciliation.ts` does the same at the top of `reconcileOrphanedRawEventsOnce()`. All 4 callers check `classification.deferred` before `materialityPass`, skip the signal insert, skip `logMaterialityRejection` (so `materiality_checked_at` is never stamped — the row stays a valid candidate for later reconciliation), and `break` out of the rest of that batch (a process-wide condition won't clear mid-cycle, so retrying the next article is pointless). `pipeline-status.ts` records `budgetClosed: true/false` + a checked-at UTC timestamp on `pipeline:last_run`, read by `apps/web/lib/status-checks.ts` (landed ahead of this, in W8-BUDGET-STATUS) for the status page's honest "Classification paused until the next UTC day" line; the zero-yield-streak alert is suppressed while `budgetClosed` is true, since a closed budget deliberately produces `fetched: 0` from every collector. Transient errors (`api_error`, `json_parse`) are explicitly untouched — they still fall back to `heuristicClassify()` as before (ADR 005, unchanged; the api_error/json_parse path stays open as of 2026-10-05).

### Rationale

A heuristic classification (keyword-regex only, severity capped at 6, no real article read) presented as if it were a normal signal is actively misleading for a materiality/market-impact product — worse than no signal at all. Waiting one UTC day for the real budget reset loses nothing for a `raw_event` already sitting in the DB: it just waits, unclassified, until the budget reopens (reconciliation picks it up — see the `ORPHAN_MAX_AGE_HOURS` change below). The real cost is on the *fetch* side, stated plainly rather than hidden: GDELT's keyless DOC API only ever returns its newest `maxrecords=250`, and RSS only keeps a 4-hour article-age window (`MAX_ARTICLE_AGE_MS`) — news that was never fetched during a closed window can be permanently lost once it ages out of those windows, in a way a GNews-style cached/delayed feed would not be. This trade-off (lose some fetch coverage during closure vs. ship a misleading heuristic classification) is the one the founder decision explicitly accepts.

`reconciliation.ts`'s `ORPHAN_MAX_AGE_HOURS` was raised from 12h to 36h (24h worst-case closed-budget window — budget reopens "next UTC day" — times a 1.5x safety margin) rather than adding new cross-run "time the budget last reopened" state: `reconcileOrphanedRawEventsOnce()` already returns before even querying candidates whenever the budget is closed, so a row can sit with zero real classification attempts for the whole closed window; sweeping it into "permanently stale" purely on wall-clock age would incorrectly treat a never-attempted row the same as a genuinely unclassifiable one. The simpler, same-file-scoped fix (more margin on the existing constant) was chosen over building new persisted reopen-timestamp tracking, which would add real state-management risk to a 30-minute-cadence job for a bounded, already-known worst case.

### Cross-tree mapping

Recorded as **D39** in `docs/claude_project/10_DECISIONS.md`.

## 37. ADR 036: Temporary Anthropic errors defer instead of falling back to the heuristic; gate rule (a) clarified (founder decision 2026-10-06)

### Context

ADR 035 deferred `budget_closed` and `spend_limit` instead of calling `heuristicClassify()`. Transient Anthropic failures (`api_error`, `json_parse`) still fell through to the keyword heuristic. Separately, live data on 2026-10-05 showed the materiality gate rejecting 5 of 5 OPEC+ decision headlines as "routine, no new information" even though rule (a) only excludes a story that merely reminds the reader of a previously-known schedule.

### Decision

`classifyEvent()` now also returns a deferred result for `api_error` and `json_parse`. `heuristicClassify()` remains only for `no_client` (no API key: local/dev). Callers use exported `shouldStopBatch(deferReason, httpStatus)`: stop the rest of the batch for `budget_closed`, `spend_limit`, and service-level `api_error` (network, HTTP 5xx, 529, 429, 401, 403); skip only that event for `json_parse` and request-specific HTTP 400/404/413 (Anthropic API Errors documentation). A deferred row keeps `materiality_checked_at` null so reconciliation retries it, bounded by existing `ORPHAN_MAX_AGE_HOURS` (36) and the existing 30-minute reconciliation cron. Gate rule (a) gained one clarifying sentence: a decision, quota, price announcement or data release reported today is new information even when the number is unchanged or expected.

### Rationale

A heuristic signal is capped at severity 6 and is less reliable than a real Claude read; waiting is bounded by the existing reconciliation constants. OPEC+ decisions were being rejected against the gate's own written rule.

### Cross-tree mapping

Recorded as **D40** in `docs/claude_project/10_DECISIONS.md`.

## 38. ADR 037: Classifier prompt includes a cleaned article excerpt when the feed stored one (2026-10-06)

### Context

`classifyEvent()` sent the model only the headline. RSS and GNews already store a summary on `raw_events.summary`, and the collectors already pass `rawEvent.summary`, but that text was read into `summaryText` and used only by the keyword fallback. Proven in code on 2026-10-06: the user prompt's event block was title, country, type, and date, with no article text. The model then rejected stories with reasons about text it never saw (for example "the article body does not disclose"). GDELT items have no summary.

### Decision

When a cleaned excerpt is available, `classifyEvent()` inserts it immediately after the Date line, inside `"""` delimiters, labeled as untrusted publisher-feed text to treat only as facts about the event. The excerpt is HTML-stripped, entity-decoded, control characters removed, at least 20 characters, and not a repeat of the title; `"""` inside it is rewritten to `'''`; longer text is cut at the last space before 400 characters. A null excerpt leaves the user prompt byte-for-byte unchanged. GDELT items never get an excerpt. The materiality-gate wording is unchanged.

GAP: 400 characters (about 100 tokens at the common 4 characters per token rule of thumb, not measured here) is a design choice, not a researched value. Measured 2026-10-06 over 3 days of raw_events: RSS summary median 338 characters, 90th percentile 630; GNews median 158, 90th percentile 436; GDELT has none.

### Rationale

The classifier saw only titles, proven in code on 2026-10-06. Oct 5 average input was 2,588 tokens per call and $0.00438 per call. About 100 extra tokens at $1 per million input tokens is about $0.0001 per call (about 2 to 3 percent of that call cost), roughly $0.07 a day at 685 calls.

### Cross-tree mapping

Recorded as **D41** in `docs/claude_project/10_DECISIONS.md`.

## 39. ADR 038: Daily Anthropic ingestion-classification budget cap, time-boxed (founder decision 2026-10-08)

### Context

`ANTHROPIC_DAILY_BUDGET_USD_INGESTION` (read by `isAnthropicBudgetAvailable("ingestion")` in `apps/backend/src/lib/anthropic-budget.ts`) already defaults to $2/day (`DEFAULT_DAILY_BUDGET_USD`, also `apps/backend/.env.example`) when the env var is unset. A prior docs-sync pass (`docs/brain/LIVE_TODO.md`, W8-DOCS-SYNC, 2026-10-07) flagged this ADR as owed — "no cap sentence was pasted into this task, so nothing written about a cap amount" — and left it unwritten pending a founder-stated figure.

### Decision

Budget cap is $2/day for 7 days from 2026-10-08. Review on 2026-10-16.

### Rationale

Confirms the existing $2/day default as the deliberate, founder-set figure rather than an unreviewed fallback, and puts a short, dated review window on it instead of leaving it open-ended.

### Cross-tree mapping

Recorded as **D42** in `docs/claude_project/10_DECISIONS.md`.

## 40. ADR 039: Price-Data Rights Memo Required Before Paid-Product Use

### Context

BBR's live price sync (`price-syncer.ts`, `price-history.ts`, `prices.ts`) currently uses Yahoo Finance data via the `yahoo-finance2` package. No rights/licensing review of that source for paid-product use has been done.

### Decision

A price-data rights memo must be completed before any price-data source is used for the paid product. Yahoo Finance (via `yahoo-finance2`) is a development and test source only until then.

### Rationale

Shipping a paid product on a data source without a completed rights review is a legal exposure the team has not evaluated; gating paid-product use behind a memo keeps Yahoo usable for development and testing without implying it has been cleared for commercial use.

### Cross-tree mapping

Recorded as **D43** in `docs/claude_project/10_DECISIONS.md`.

## 41. ADR 040: `apps/backend` now depends on `@blue-beacon-research/shared` (W-REGISTRY commodity registry)

### Context

`apps/backend/src/routes/signals.ts` and `apps/backend/src/lib/relevance-rank.ts` both carried a comment stating apps/backend deliberately does not depend on `@blue-beacon-research/shared`, duplicating small literal lists instead of adding that cross-app dependency. W-REGISTRY (2026-10-10) consolidated every per-commodity-asset fact (Yahoo ticker, Claude classifier allowlist/aliases, RSS relevance-filter anchor words) that was hand-duplicated across `packages/shared/src/constants/commodities.ts`, `price-syncer.ts`, `claude.service.ts`, `relevance-filter.ts`, and `price-history.ts` into one `COMMODITY_REGISTRY` export in the shared package, and the task explicitly required the four backend consumers to derive their lists from it.

### Decision

`apps/backend` now has `@blue-beacon-research/shared` as a `workspace:*` dependency (added to `apps/backend/package.json`) and imports `COMMODITY_REGISTRY` from it in `price-syncer.ts`, `claude.service.ts`, `relevance-filter.ts`, and `price-history.ts`. The prior "duplicate rather than depend" pattern in `signals.ts` / `relevance-rank.ts` is unchanged and not retroactively converted — this decision covers only the new commodity-registry imports, not a blanket reversal.

### Rationale

The task explicitly asked for one registry; honoring that required the dependency. Flagged here rather than applied silently because it reverses a previously deliberate, twice-stated architectural choice elsewhere in the same codebase. Required an unrelated fix to make it work: `packages/shared/package.json` was missing `"type": "module"`, so tsx (used by all backend tests/scripts) transpiled the package's `export *` barrel to CommonJS and Node's ESM/CJS interop only exposed `default`/`module.exports`, not the real named exports — added `"type": "module"` to fix resolution for `tsx`-run code (Next.js's bundler in `apps/web` was unaffected either way).

### Cross-tree mapping

Recorded as **D44** in `docs/claude_project/10_DECISIONS.md`.

### Reversed 2026-10-10

apps/backend does not depend on packages/shared at runtime. Compiled node output cannot load shared's TypeScript source, and Railway builds from root directory /apps/backend. The registry is duplicated in apps/backend/src/lib/commodity-registry.ts and a parity test keeps both copies equal.

## 42. ADR 041: Asset admission by coverage state, 2026-10-10

### Context

BBR's roadmap for which commodities/currencies to add next had been judged partly by how many assets competitors claim to cover (vendor-stated numbers that differ from each other and are not independently audited) and partly by an unwritten headline-count threshold. Neither is a sound admission bar.

### Decision

An asset moves up three states. (1) Event coverage: a named exposure from an allowed source type (agency report, peer-reviewed study, regulation, BBR's own data, or a competitor's published coverage) plus a classifier mapping test reported as "N correct of M." No headline-count threshold. (2) Price coverage: a verified ticker plus acceptable data rights. (3) Historical validation: enough valid observations; the minimum count has no source, so it is an open gap; the out-of-sample rule stays. User evidence orders the queue but does not block event coverage. No numeric breadth target (no "30+" or "20+").

Roadmap: T1 — TTF gas, RBOB gasoline, heating oil (code merged 2026-10-10; backend deploy pending) and a shipping lens built on existing fields (event_category, shipping_proximity, market_mechanism). T2, event coverage first — vegetable oils, soybeans and soybean oil, sugar, aluminium, nickel, coffee, cocoa. T3, catalogue only — cotton, rice, livestock, fertiliser, iron ore and steel, lumber, oats.

Note: sugar (SB=F) and cotton (CT=F) fail yf.quote() with a schema validation error on yahoo-finance2 4.0.0 (chart() works); whether 4.0.3 fixes it is untested.

### Rationale

A probe on 2026-10-09 showed 18 of 20 candidate tickers return clean daily data; competitor coverage numbers are vendor-stated and differ from each other.

### Cross-tree mapping

Recorded as **D45** in `docs/claude_project/10_DECISIONS.md`.

## 43. ADR 042: Price history reads — auth decision from the auth-address client, data reads use the server key (2026-10-11)

### Context

`/api/prices/history` and `/api/prices` (Tier 1) built their own cookie-scoped Supabase client from `NEXT_PUBLIC_SUPABASE_URL` + `cookies()`. Login runs through `NEXT_PUBLIC_SUPABASE_AUTH_URL` (the auth proxy, added 2026-09-27), so the cookie names Supabase sets at login never matched what a client built from the raw project URL expects. Both routes saw no valid session, fell back to anonymous RLS, and returned zero rows — logged-in users got empty price charts and sparklines site-wide (the 1M chart and every watchlist sparkline use `/api/prices/history`); Vercel logs showed "Invalid Refresh Token: Refresh Token Not Found" on both routes.

### Decision

Price history reads. Auth decision comes from the auth-address client (`getRouteSupabaseClients`); data reads use the server key. No route builds a cookie client from the raw project URL for session decisions, because the cookie name depends on the address and login uses the auth proxy address (env var created 2026-09-27).

`/api/prices/history/route.ts` was also refactored to an injectable-deps `handleHistoryGet(req, deps)` export (same pattern as `lib/events-post-handler.ts`) so the 401/db-error/rate-limit paths are unit testable without a mocking framework. A failed DB read on either the ranged or snapshot query now returns `502 db_error` instead of a silent `{ points: [] }` — the sparkline (`WatchlistClient.tsx`) and drill-down chart (`watchlist/[symbol]/page.tsx`) both throw on `!res.ok || json.error` (shared via `parsePriceHistoryPoints`) and show "Price history unavailable right now" plus Retry instead of the pre-existing "not enough history" copy, which was indistinguishable from a real outage. `/admin` status gained a "Price History" check (`evaluatePriceHistoryHealth` / `checkPriceHistory`): Operational requires >=100 USOIL rows in the last 30 days and a newest row <=45 minutes old — a data-freshness check, not a research claim. `WatchlistClient`'s `watch`/`isSuggested` `useState` initializers also stopped reading `localStorage` directly (React hydration error #418); the card grid now stays behind a 4-card skeleton until the existing hydration effect completes.

### Rationale

`lib/supabase-server.ts`'s `getRouteSupabaseClients()` already resolves `user` through the auth-proxy-routed client and separately exposes a service-role `supabase` client for the actual table read — exactly the split these two routes were missing. Reusing it instead of hand-rolling a third cookie client avoids reintroducing this exact class of bug a third time (see the SSE 401 history already documented in `lib/supabase-server.ts`).

### Cross-tree mapping

Recorded as **D46** in `docs/claude_project/10_DECISIONS.md`.

## 44. ADR 043: Price-source policy, 2026-10-11

### Context

Live prices come from Yahoo Finance through `yahoo-finance2`. On 2026-10-10 a price-data rights review was required before any price source is used in a paid product, and Yahoo was limited to development and test until that review. BBR has no paying customers.

### Decision

Yahoo-sourced prices are development and test only while BBR has no paying customers. No new Yahoo assets are added. Before the first paying customer, each priced asset moves to a free source with clear display rights, events-only coverage, or a licence funded by revenue. A lawyer reviews the price-data questions before go-live.

Free sources with clear terms found: EIA (US petroleum spot, weekly lag), ECB (6 of 7 FX pairs), World Bank Pink Sheet (monthly; licence default CC BY 4.0 with per-dataset exceptions, Pink Sheet file line unconfirmed).

### Rationale

A paid product needs a price source whose display rights are known. The three sources above publish terms. The Pink Sheet file's own licence line is still unconfirmed, so it is not treated as cleared.

### Cross-tree mapping

Recorded as **D47** in `docs/claude_project/10_DECISIONS.md`.

## 45. ADR 044: Tier-2 assets are event-only, 2026-10-12

### Context

On 2026-10-10, asset admission moved to coverage state. Vegetable oils, soybeans and soybean oil, sugar, aluminium, nickel, coffee, and cocoa were the event-coverage-first list. They had no cleared price source.

### Decision

`VEG_OILS`, `SOYBEANS`, `SUGAR`, `COFFEE`, `COCOA`, `ALUMINIUM`, and `NICKEL` use provider `"none"`. They have no price feed or chart, and they add no ingestion filter anchors until a measured test shows no harm to existing assets. Pages show "NEWS ONLY (NO PRICE FEED)". Tag precision is checked by reading the first 15 tagged signals.

### Rationale

Event coverage can ship without a price series. Empty filter anchors leave the existing keyword path unchanged until a test shows the new tags do not change keep or drop results for assets that already have prices.

### Cross-tree mapping

Recorded as **D48** in `docs/claude_project/10_DECISIONS.md`.

## 46. ADR 045: Filter expansion rules, 2026-10-12

### Context

The tier-2 assets have no filter anchors. Extra retrieval would change which headlines reach the materiality gate and could change yield on assets that already have coverage.

### Decision

New retrieval flags `T2_PAIR_RULE`, `GNEWS_T2_QUERY`, and `GDELT_T2_QUERY` default OFF. They are switched on one at a time, 24 hours apart, only after drop-store data is read. `T2_PAIR_DAILY_MAX` (default 20 per UTC day, in memory, resets on restart) bounds extra gate calls. The rule may only add keeps, never remove one (property test). Rollback is unsetting the flag.

Old-asset guard: compare 3-day per-asset signal counts before and after each flag. Roll back if any old asset falls below its lowest Oct 6–10 value two days running.

`GATE_SHADOW_ENABLED` stays off. Its own bucket `ANTHROPIC_DAILY_BUDGET_USD_SHADOW` defaults to $0.50 a day.

The thresholds above are working rules from BBR's own data, not published standards.

### Rationale

Turning every retrieval change on at once would make a yield drop impossible to attribute. The pair rule is written so it can only add a keep. The daily slot and the shadow budget cap the extra paid calls. The Oct 6–10 floor is taken from BBR's own counts.

### Cross-tree mapping

Recorded as **D49** in `docs/claude_project/10_DECISIONS.md`.

## 47. ADR 046: Speed and timing claims on the site

### Context

Measured delay from the earliest linked report to our flag is a median of about 171 minutes over open collection hours since 2026-10-06, about 12 hours for signals whose first source was the free GNews plan, and about 43 minutes for signals whose first source was RSS. Advertising rules in the UK (CAP Code), the US (FTC substantiation) and India (CCPA 2022) treat an unqualified "fastest" as an objective comparison that needs evidence before it is printed.

### Decision

(a) No speed superlative (fastest, quickest, first to, real-time, instant) in site or ad copy until a public benchmark exists. (b) A speed number may be shown only if it is read live from the database, carries its window and count in the same line, and links to a public method page. (c) The tagline "Intelligence before markets move." stays parked. (d) Internal pitch lines such as "Bloomberg-grade", "same intelligence quality" and "we win on speed" are not used in site or ad copy. (e) Timestamp labels are Published or First seen by GDELT, Fetched by BBR, Flagged by BBR, and Delay measured from the earliest linked report. Times are shown in UTC.

### Rationale

The open-hours median is about 171 minutes, and the free GNews path is about 12 hours, so a speed superlative would not match this record. The advertising rules above treat "fastest" as a comparison that needs proof. A number on the site has to be the live figure, with its window, its count, and a method page.

### Cross-tree mapping

Recorded as **D50** in `docs/claude_project/10_DECISIONS.md`.

## 48. ADR 047: Eight canonical signal regions (2026-10-15)

### Context

`signals.region` was free text. In the 90 days before 2026-10-15, most rows already matched a short region list after case and hyphen folding, and the rest were multi-region strings or sub-regions. Alert matching already ignores case and hyphens.

### Decision

New classifications store one of `middle-east`, `eastern-europe`, `europe`, `north-america`, `south-america`, `asia-pacific`, `africa`, `global`. `americas` remains a legacy id for rows that have no country mapping to north-america or south-america. The first named segment of a multi-region string is the primary region. Country lookup uses the majority canonical label in stored signals when that label is a strict majority, otherwise UN M49.

### Rationale

The eight ids match the competitor region chips and BBR's own counts. Collapsing free text at write time keeps filters and alert rules on one list. Legacy `americas` stays until a backfill can split it with a country.

### Cross-tree mapping

Recorded as **D51** in `docs/claude_project/10_DECISIONS.md`.

## 49. ADR 048: No brand, colour or font change without founder approval (2026-10-17)

### Context

On 2026-10-17 a restyle (new palette, Plex Sans + Newsreader fonts, a reworked desk shell, keyword presets, and a desk-polish pass) shipped across five commits without founder approval. It conflicted with the existing brand kit and design system and was reverted in full: `b6eac54`, `c4abe33`, `68125a7`, `c19367e`, `61381c3`.

### Decision

No brand, colour, or font change ships without explicit founder approval first. This covers palette tokens, typography, and shell/layout restyles — not ordinary component or copy work that stays inside the existing design system.

### Rationale

The restyle had to be reverted in full because it was never approved and conflicted with standing brand and design-system constraints. Requiring approval before the work ships, rather than after, avoids repeating a five-commit revert.

### Cross-tree mapping

Recorded as **D52** in `docs/claude_project/10_DECISIONS.md`.

## 50. ADR 049: Daily AI budget stays at $2 until go-live; no monthly limit variable; gate shadow trial stays off (2026-10-17)

### Context

Ingestion spend was $2.00 on each full UTC day from 2026-10-09 to 2026-10-16, at about 405 to 410 calls. On 2026-10-16 collection stopped at about 05:02 UTC after GDELT returned 205 of 444 raw rows (17 of the 205 linked to signals, against 30 of 94 for GNews and 33 of 145 for RSS), against about 09:32 UTC on 2026-10-15. Signals per day were 71 and 75. On 2026-10-12 and 2026-10-13 no signals were stored because the Anthropic Console monthly limit blocked calls (that limit is set in the Console, not by a BBR variable).

### Decision

Keep `ANTHROPIC_DAILY_BUDGET_USD_INGESTION` at 2 on the workers and backend services until go-live, then raise to 4 with the one-day test. Do not set `ANTHROPIC_MONTHLY_LIMIT_USD` (the daily caps are the control; the monthly-warning code stays inert). `GATE_SHADOW_ENABLED` stays unset. The existing sentence in the 2026-10-12 filter-expansion entry that says the gate shadow stays off remains true.

### Rationale

Money limits how long collection runs, never how well one article is judged.

### Cross-tree mapping

Recorded as **D53** in `docs/claude_project/10_DECISIONS.md`.

## Analytics stays off until the visitor accepts (2026-11-07)

### Context

PostHog initialized whenever an analytics key was set. Visitors had no way to refuse it, and campaign tags were stored on arrival.

### Decision

PostHog stays off until the visitor accepts. The privacy page names PostHog, hosted in the EU region. It counts page visits and sign-up steps. A later decline opts out and resets. Cookie settings in the footer changes the choice. Campaign tags are stored in the browser only after acceptance. Lead and sign-up forms still read tags on the current page address. No retention period is set. The key is not configured, so nothing is sent.

### Rationale

The founder set this on 2026-11-07. Whether first-party attribution needs consent is a design choice, not a researched legal conclusion.

### Cross-tree mapping

The same entry is in `docs/claude_project/10_DECISIONS.md`.

## 51. ADR 050: No raw statistical confidence number anywhere in the product UI (2026-12-12)

### Context

The confidence value the classifier self-reports (its own certainty in its read of an event, not a calibrated probability of a price move) was printed as a percent in four places: the public homepage's featured-signal card ("Classification confidence"), the dashboard's featured card (`data-tour="confidence-score"`), `SignalQuickView.tsx`'s preview drawer, and per-asset `CommodityChip` aria-labels. Chips had already been fixed to show ticker/direction only in an earlier pass, but the other three spots still printed `Math.round(confidence*100)%`, and `lib/help-faq.ts`'s FAQ answer still described it as shown "on the featured card, stream rows, and some previews."

### Decision

No raw confidence percent is shown anywhere in signed-in or signed-out product UI. The screen-reader label on commodity chips keeps the exact wording "model classification confidence N%" (accessibility text, not visible UI). The confidence value itself stays in every API response and type — this is a display-only rule, not a data-removal rule.

### Rationale

The number is a self-reported model certainty, not a calibrated probability of a price move — showing it as a precise percent invites readers to treat it as one. This decision was made in the separate business-planning/research tool (project research docs, October 2026); recording it here because this repo had no record of it and TASK NODATA-CONF-F1 Part 2 is the enforcement of it.

### Cross-tree mapping

Recorded as **D54** in `docs/claude_project/10_DECISIONS.md`.
