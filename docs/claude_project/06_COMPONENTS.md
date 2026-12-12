# 06_COMPONENTS.md — Frontend Component Reference

> **📍 Doc status — current as of 2026-11-09** for the event page's server-rendered hero. `claude/23_TODO.md` is not in this repo.

> ⚠️ UPDATED 2026-12-13 (TASK MERGE-DEC12C — catch-up for TASK GOLIVE-FIX1, which shipped 2026-12-12 but left this file out) — `MediaImpactTag.tsx` now shows only the entity name and the fixed disclaimer line (no caveat prop; `mediaImpactCaveat` removed end to end). `MarketImpactAssessment.tsx`'s chip label "Predicted"→"Assessed"; `EventDetailClient.tsx` "Full Analyst Briefing"→"Full Briefing". `TopBar.tsx` no longer shows the invented "v2.4.0-STABLE" version label. `lib/media-impact-watchlist.ts` deleted (dead code). Full detail: `docs/brain/06_COMPONENTS.md`, `docs/brain/LIVE_TODO.md`.

> ⚠️ UPDATED 2026-11-30 (TASK W8 Part 1) — the watchlist symbol page's click-to-attribute chart panel is extracted into its own `ChartAttributionPanel.tsx`, heading changed from "Why did this move happen?" to "BBR signals near this date" (old text removed everywhere in `apps/web`), now caps at 2 rows and shows a dedicated no-record message. Full detail: `docs/brain/06_COMPONENTS.md`, `docs/brain/05_API.md`.

> ⚠️ UPDATED 2026-11-17 (TASK W6 Part 3, `this commit`) — `MarketImpactAssessment`'s method-note sentence (sample size/asset/checkpoint hours) now renders once per signal instead of once per affected asset. Full detail: `docs/brain/06_COMPONENTS.md`, `docs/brain/LIVE_TODO.md`.

> ⚠️ UPDATED 2026-11-09 (`this commit`) — the event page shows the title, summary, clocks, and the earliest outlet in the first HTML. Heavier sections stream after. The outlet is a link only when a URL is stored. Full detail: `docs/brain/06_COMPONENTS.md`, `docs/brain/LIVE_TODO.md`.

> ⚠️ UPDATED 2026-11-15 (TASK W5 Part 2) — the event page's Sources/"timeline" tab now matches the hero: a source with no URL renders as plain text, not a link to `#`. Full detail: `docs/brain/06_COMPONENTS.md`, `docs/brain/LIVE_TODO.md`.

> ⚠️ UPDATED 2026-11-24 (TASK NQW3-FILTER1 Part 8) — the event page's Sources tab now shows a required credit line under an official-publisher row (Fed, EIA, ECB, Bank of Japan, Bank of England) and under a GDELT-origin row (with a link to the GDELT Project). Full detail: `docs/brain/06_COMPONENTS.md`, `docs/brain/LIVE_TODO.md`.

> ⚠️ UPDATED 2026-11-09 — command palette empty copy is "No matches. Try fewer words."; older matches can widen the window; assist `no_confident_answer` adds no error text. Full detail: `docs/brain/06_COMPONENTS.md`, `docs/brain/LIVE_TODO.md`.

> ⚠️ UPDATED 2026-11-09 — a same-coordinate cluster opens a list and does not zoom. The sidebar still lists those signals. Full detail: `docs/brain/06_COMPONENTS.md`, `docs/brain/LIVE_TODO.md`.

> ⚠️ UPDATED 2026-11-09 — `/map` shows a "Loading events" chip and a dimmed canvas until the first payload. Full detail: `docs/brain/06_COMPONENTS.md`, `docs/brain/LIVE_TODO.md`.

> ⚠️ UPDATED 2026-11-09 — the map imports MapLibre and its CSS from the installed package. The worker is served by this app. Full detail: `docs/brain/06_COMPONENTS.md`, `docs/brain/LIVE_TODO.md`.

> ⚠️ UPDATED 2026-11-08 (`2002140`, `a3f866f`, `4e2887a`, `3d4faa8`, `ca54a87`) — two public text pages, `/research-standard` and `/corrections`, use the About page layout. The homepage footer and How It Works link both. Full detail: `docs/brain/06_COMPONENTS.md`, `docs/brain/LIVE_TODO.md`.

> ⚠️ UPDATED 2026-11-08 (`faeeed5`) — accepted analytics still counts page visits. Session recording, autocapture, heatmaps, surveys, and performance capture are off in the init call. Full detail: `docs/brain/06_COMPONENTS.md`, `docs/brain/LIVE_TODO.md`.

> ⚠️ UPDATED 2026-11-07 — Visitors choose before analytics runs. Cookie settings in the public footer reopens that choice. Full detail: `docs/brain/06_COMPONENTS.md`, `docs/brain/LIVE_TODO.md`.

> ⚠️ UPDATED 2026-10-28 (live-check follow-up) — Three overflow fixes found live after the `PageShell` rollout below shipped: dashboard stream row single-line breakpoint moved from `md:` to `lg:`, `SignalTable` column widths tightened so the table fits a 1118px box, `PulseTiles` grid now auto-fits its container instead of keying off window width. Full detail: `docs/brain/06_COMPONENTS.md`.

> ⚠️ UPDATED 2026-10-28 — One shared `PageShell`/`PageHeader`/`Toolbar` kit now backs every signed-in page; new `ui/checkbox`, `ui/switch`, `signals/StatusLine`. Dashboard gained Sort, active-filter chips, Table row selection + CSV export; watchlist's add control is now a working dialog. Full detail: `docs/brain/06_COMPONENTS.md`.

> ⚠️ UPDATED 2026-10-17 — Homepage Analyst pricing feature is "Signals with checkable sources". `NotificationConnectPrompt` no longer says "as it happens". Full detail: `docs/brain/06_COMPONENTS.md`.

> ⚠️ UPDATED 2026-10-16 — Dashboard, map, watchlist, the symbol page, and alerts show the same slow-data line and Retry when a fetch times out or fails. Full detail: `docs/brain/06_COMPONENTS.md`.

> ⚠️ UPDATED 2026-10-16 — Event detail aborts its fetch at 20000 ms and shows a retry when the fetch times out or fails (`b2fe912`). Full detail: `docs/brain/06_COMPONENTS.md`.

> ⚠️ UPDATED 2026-10-15 — Those six colours use the CSS variables. Props and layout are unchanged. Full detail: `docs/brain/06_COMPONENTS.md`.

> ⚠️ UPDATED 2026-10-15 — `FirstTouchCapture` and `FirstTouchLogger` (`9da1540`) keep campaign tags and an external referrer host in the browser for the visit and save them on email signup. No cookie. Full detail: `docs/brain/06_COMPONENTS.md`.

> ⚠️ UPDATED 2026-10-14 — the signal drawer shows the report count, unique outlets when a domain or source label exists, and up to five headlines. `sources[].domain` falls back to the article hostname. Full detail: `docs/brain/06_COMPONENTS.md` §3.4.

> ⚠️ UPDATED 2026-10-15 — The three Clock values (source, fetch, flag) render in UTC as "14 Oct 2026, 12:30 UTC". A missing or invalid time is "n/a". Full detail: `docs/brain/06_COMPONENTS.md`.

> ⚠️ UPDATED 2026-10-15 — `FreshTag` takes optional `eventDate` and says "Reported" or "Flagged". Event detail shows a 2×2 Clock group (source, fetch, flag, delay) and counts distinct headlines. The price block is "Price timeline:". Full detail: `docs/brain/06_COMPONENTS.md`.

**Framework:** Next.js 16 + React 18 + TypeScript
**Component library:** Shadcn/ui (Radix UI primitives)
**Styling:** Tailwind CSS + CSS variables
**Classification: Internal — CTO Level**

---

## 1. LAYOUT COMPONENTS

### Logo (`components/Logo.tsx`) — rewritten 2026-10-09

Renders the founder's real logo (navy "B" mark + wordmark) as an image — previously plain CSS/Tailwind text. Props: `{ className?: string; variant?: "full" | "icon" }`, default `"full"` (`/brand/lockup-white.png`, icon+wordmark). `"icon"` (`/brand/mark-white.png`, mark only) is used wherever the brand name already renders as adjacent text (`PublicHeader`, homepage footer, `Sidebar`) so the wordmark isn't duplicated. `login`/`signup` use the same `mark-white.png` asset directly via a plain `<img>`, not through this component, replacing a generic Lucide `Shield` icon. Full detail: `docs/brain/06_COMPONENTS.md` §1.2, `docs/brain/14_CHANGELOG.md` v0.157.0.

### PublicHeader (`components/layout/PublicHeader.tsx`) — added 2026-09-23 (#186 Phase 2)

Shared chrome for the logged-out public pages `/accuracy` and `/status`, which previously carried a byte-identical copy of the same header and drifted independently. Takes one prop, `badge: string` ("TRACK RECORD" / "SYSTEM MONITOR").

Responsive behavior (this is the whole reason it exists): `px-4 md:px-8`, `min-w-0` + `truncate` on the wordmark so it can shrink instead of wrapping to three lines, `shrink-0` on the logo and the Terminal link, the badge `hidden md:inline`, and `min-h-[44px] md:min-h-0` on the Terminal link for a thumb-sized tap target. Before extraction both pages overflowed 360px viewports by 111px and 117px.



### MobileTabBar (`components/layout/MobileTabBar.tsx`) — added 2026-09-23 (#186 Phase 3)

Fixed bottom navigation bar, `md:hidden`, rendered from `(dashboard)/layout.tsx` alongside `Sidebar`/`TopBar`. Five slots: **Feed** (`/dashboard`), **Map** (`/map`), **Alerts** (`/alerts`, unread badge — same `unreadCount` as `Sidebar`), **Watchlist** (`/watchlist`), **More** (opens the existing off-canvas drawer via `useUIStore`'s `mobileSidebarOpen`, same drawer `Sidebar` already renders — Calendar/Backtesting/Settings/Help/Logout all live there, not duplicated into the tab bar). Reuses `Sidebar`'s exact Material Symbols icon names so mobile and desktop share iconography. All 5 tap targets are ≥44px tall. `TopBar`'s old mobile hamburger button was removed in the same change — it opened the identical drawer, now redundant with More.

### About page (`apps/web/app/about/page.tsx`) — added 2026-10-09

Public page, `AboutPage`. Same chrome as `/how-it-works` (`PublicHeader`, dark tokens, monospace footer). Copy covers what the platform is, the three homepage steps, the existing no-investment-advice sentences, and support@bluebeaconresearch.com. No founder name, address, or legal entity.

### Privacy page (`apps/web/app/privacy/page.tsx`) — rewritten 2026-10-09

Public page, `PrivacyPage`. Keeps the previous paragraphs and adds headed sections for collection, processors, retention, cookies and analytics, data sent to Anthropic, and export/deletion by email. Copy is limited to facts confirmed in migrations and application code. `Last updated: October 2026`. The opening payment paragraph (same day) states that paid plans cannot be purchased on this site yet. The analytics sentence points questions to support@bluebeaconresearch.com.

### LegalDisclaimerFooter (`components/layout/LegalDisclaimerFooter.tsx`) — added 2026-09-26

Site-wide legal disclaimer footer (not-investment-advice / not-a-registered-adviser language), no props, `data-testid="legal-disclaimer-footer"`, muted small `font-mono` text matching the existing `/status` and `/accuracy` footer styling. Rendered in `(dashboard)/layout.tsx` (below `<main>`, so it appears on every page in that route group) and directly in `app/status/page.tsx` + `app/accuracy/page.tsx` — the two pages that render `PublicHeader`; there's no shared public layout wrapping them to add it to instead.

### Sidebar (apps/web/components/layout/Sidebar.tsx)
> ⚠️ UPDATED 2026-10-17 (WEB-FINISH task 5a) — this sidebar's unread badge (and `MobileTabBar`'s Alerts slot, and `/alerts`' zero-rules empty-state line) all read the same persisted `useUIStore.unreadCount`, which `NotificationPanel.tsx` only wrote inside `if (alerts.length > 0)`. An empty `/api/alerts/recent` response never reset it, so a stale non-zero badge from a prior session could stick with nothing in the inbox to back it up. Fixed to call the tally unconditionally. Full detail: `docs/brain/06_COMPONENTS.md` §2.1.
**Used in:** (dashboard)/layout.tsx
**Fixed left, 256px wide. At `md`+ always visible. Below `md` an off-canvas drawer (`-translate-x-full` / `translate-x-0`) driven by `useUIStore.mobileSidebarOpen`, with a tap-outside backdrop. (#133, 2026-09-12)**

Props: None (reads auth + route from hooks)

Sections:
- Logo: real `Logo` component (`variant="icon"`, the real navy/white "B" mark — 2026-10-09, previously no mark at all) + "Blue Beacon Research" brand text, both inside `<Link href="/dashboard">` (2026-09-18); ALPHA badge beside it is not a link
- Nav items (each 44px height, hover bg-elevated, active: green left border + text-accent):
  - Intelligence Feed → /dashboard
  - Global Map → /map
  - Alerts → /alerts (+ red badge with unread count from useUIStore)
  - Watchlist → /watchlist
  - Settings → /settings
  (Backtesting removed from NAV 2026-12-12, TASK NODATA-CONF-F1 Part 1 — page still exists, just unlinked; see §"BacktestingPage" above)
- Bottom section:
  - "Node: BB-ALPHA-09" text (cosmetic)
  - Help link → `/help` (#155 FAQ + feedback form)
  - Replay Tour button (`md:hidden`, added 2026-09-24 #186) — mobile-only equivalent of `TopBar`'s desktop-only "Help & Guidance" icon; calls `useUIStore.startTour()` and navigates to `/dashboard` if elsewhere, same as `HelpModal`'s `handleReplayTour`
  - Logout button → supabase.auth.signOut()

Active state detection: usePathname() from next/navigation.

---

### TopBar (apps/web/components/layout/TopBar.tsx)
**Used in:** (dashboard)/layout.tsx
**Fixed top. `left-0` below `md`; `md:left-[256px]` at desktop so it clears the permanent sidebar.**

Contains:
0. **Hamburger (below `md` only)** — `menu` icon, first control in the bar, opens the off-canvas sidebar (#133)
1. **Search button** — looks like the old search bar (icon + "Search signals, coordinates, entities..."); `aria-label="Open search"`. Click sets `useUIStore.commandPaletteOpen` and opens `CommandPalette`. No in-page filter; `searchQuery` / `searchSubmitted` removed from the store.

1b. **Connect-channel icon (`forum`)** — all screen sizes. Opens `NotificationConnectModal` (wraps existing `<TelegramConnect />`). Distinct from the alerts bell. (#112)

1c. **Command palette (`CommandPalette.tsx`)** — Cmd+K / Ctrl+K **and** the header search button. Same Pages / Signals / Watchlist / Alert Rules search as 2026-09-20 (Fuse.js keywords + `sort=relevance` Signals + Suggested assist). **2026-09-20 header unify:** `open` lives in `useUIStore.commandPaletteOpen` so TopBar can open it. **Last-resort fallback:** if that search settles empty and assist is off or not `ok`, a single static **"Not sure? Try"** item links `/dashboard` (no extra network call). Keyword lists expanded (e.g. "oil price"→Watchlist). FAQ copy indexed as of #155 (`SEARCH_FAQ_ENTRIES` + Help page in Pages).
> ⚠️ UPDATED 2026-10-17 (WEB-FINISH task 5c) — a `503` from `/api/search/assist` (today's Anthropic budget closed) is now a distinct `"unavailable"` status instead of collapsing into the ordinary empty-result state; it renders one line, "AI answers are unavailable right now. Page and signal search still work.", with no mention of the budget or a schedule. Full detail: `docs/brain/06_COMPONENTS.md`.
2. **Notification Bell (🔔)**
   - Badge: red dot with unread_count from useUIStore.unreadAlerts
   - onClick: toggles useUIStore.notificationPanelOpen
   - Renders NotificationPanel when open

3. **Help icon (?)**
   - onClick: toggles useUIStore.helpModalOpen
   - Renders HelpModal when open

4. **User avatar circle**
   - Shows user initials (first letter of full_name)
   - Background: accent green
   - onClick: toggles user dropdown
   - Dropdown: user name, email, divider, Help link (`/help`), Settings link, Sign Out button

5. **Real username + "v2.4.0-STABLE" version tag** — top right (loading-state fallback name is "Account", not real branding — the prior "Terminal Sentinel" fallback was removed 2026-09-24 per D29/ADR 025)

---

### NotificationPanel (apps/web/components/NotificationPanel.tsx)
**Position:** Fixed right-side drawer, 360px wide, slides in from right
**Trigger:** Bell icon in TopBar

Content:
- Header: "Recent Alerts" + close X + "Mark all read" button
- List: last 10 alerts_sent from GET /v1/alerts/recent
- Each item: severity colored dot + time ago + signal title + "View →" link (`<a target="_blank" rel="noopener noreferrer">` to `/events/{id}`, #123 remainder 2026-09-19)
- Unread items: bg-elevated (slightly brighter background)
- Read items: normal background
- Empty state: Bell icon + "No alerts yet. Create alert rules to get started."
- Footer: "Manage alert rules →" → /alerts

On open: marks all alerts as read (via API), resets unread_count badge.

> ⚠️ UPDATED 2026-08-25 — the "View →" link is now conditional, not universal. If an
> item's `alerts_sent.status` isn't `delivered` (i.e. `queued` — no delivery channel
> connected — or `failed`), it shows an amber "Not Delivered" / red "Delivery Failed"
> badge and a one-line explanation instead of the "View →" link, and the row dims
> slightly (`opacity-70`). Fixed in `3c2378c` because a queued/failed alert previously
> rendered identically to a real delivered one, silently masking dispatch failures. See
> `docs/brain/08_CURRENT_STATUS.md`'s 2026-08-25 entry.

---

### NotificationConnectModal (apps/web/components/NotificationConnectModal.tsx)
**Trigger:** TopBar `forum` icon, or the contextual prompt after 3 signal-detail views
**Body:** existing `<TelegramConnect />` (Settings page usage unchanged)
**Dismissed flag:** closing this modal does **not** write `profiles.notification_prompt_dismissed_at` — only the contextual prompt's "Not now" does. (#112, 2026-09-12)

### DiscordConnect (apps/web/components/DiscordConnect.tsx)
**Used in:** Settings → NOTIFICATIONS, immediately after `<TelegramConnect />` and its divider (before Daily Digest).
**Flow:** paste a Discord incoming-webhook URL → Save upserts `user_channels.discord_webhook_url` + `discord_connected_at` via the browser client (`user_channels_all_own`). Test POSTs `{ webhookUrl }` to `/api/discord/test` (auth required, server-side fetch). Connected state uses the same Linked badge language as TelegramConnect, plus Disconnect (both columns → null). No bot, no OAuth, no connect-code polling. Missing-client Save/Disconnect toast uses honest account-connect copy (`throwIfNoSupabase`); `"Supabase client not available"` is `console.error` only. Settings profile/digest toasts use the same rule — no PostgREST interpolation (#138). Dashboard/map cached-feed banner uses `feedDegradedCopy()` (never interpolates `fallbackReason`).

### Alerts create-rule modal (`(dashboard)/alerts/page.tsx`)
Channel checkboxes for Telegram / Discord / Slack. `modalChannels` defaults to whichever of `telegram_chat_id` / `discord_webhook_url` / `slack_webhook_url` are present on the current user's `user_channels` row, else `["telegram"]`.

> ⚠️ UPDATED 2026-10-02 (PERS-Pn, migration **not yet applied to the live DB**) — the matched-signal card's "Alert threshold" `CardSection` on `(dashboard)/alerts/page.tsx` now also shows a small one-line "Matched because you follow: …" reason (new `matchReasonLabel()` helper), sourced from each `alerts_sent` row's new `match_reason` column via `GET /api/alerts/recent` (already returns it, no route change). Watchlist hits first, then commodity, then forex, then region — same order as the backend's chat-delivery line. Renders nothing when `match_reason` is null (pre-migration rows, or a severity-only rule with nothing to report). Full detail: `docs/brain/06_COMPONENTS.md`, `05_API.md`.

### AlertRuleTrendChart (apps/web/components/alerts/AlertRuleTrendChart.tsx, new 2026-09-25, `f019cb9`)
Small 14-day real match-count trend under each rule's name on `/alerts`, fed by `GET /api/alerts/rule-stats` (see `05_API.md`). Recharts `BarChart`, one bar per day, plus a "N matches this week" summary number (last 7 of the 14 days) shown at all breakpoints — day labels are desktop-only via the tooltip, mobile keeps the bar shape + the summary number rather than dropping the chart. `isTrendSparse(totalMatches, ruleCreatedAt)` gates an `AlertRuleTrendEmptyState` ("Not enough history yet") instead of a near-empty chart when a rule has fewer than 3 all-time matches or is less than 7 days old — both fixed thresholds, no per-rule config in this v1. All counts are real `alerts_sent` data; nothing here is fabricated or estimated.

### NotificationConnectPrompt (apps/web/components/NotificationConnectPrompt.tsx)
**Mounted in:** (dashboard)/layout.tsx
**Shows** after `NOTIFICATION_PROMPT_AFTER_SIGNALS` (3) signal-detail mounts this session, if `notification_prompt_dismissed_at` is null and Telegram is not already connected (`/api/telegram/status`). Compact non-blocking card. Body: "Connect Telegram to receive this kind of signal." "Not now" updates the user's own `profiles` row.

### FeatureHints (apps/web/components/onboarding/FeatureHints.tsx) (2026-09-19)
**Mounted in:** (dashboard)/layout.tsx, next to ProductTour.
**Not a tour.** Uses Driver.js Feature Hints (`driver.js/hints`): one pulsing beacon per page, click expands a 1–2 sentence popover, `overlay: false`, no next/back. Hidden while `tourActive`.
**Targets:** `/watchlist` `[data-hint="watchlist_chips"]` (header: + Add Asset button + ADD COMMODITY dropdown — category chips removed 2026-09-25, #186); `/dashboard` `[data-hint="dashboard_filters"]` (FilterBar); `/events/[id]` `[data-hint="event_record"]` (RECORD).
**Seen:** `localStorage` `bbr_hint_seen_<id>` — per-browser, as specified (not `user_preferences`). Dismiss on Got it or on clicking the highlighted control.
**RECORD hover tooltip** (always-on, not a hint): `RECORD_BUTTON_TOOLTIP` in `lib/feature-hints.ts`, wrapping the event-detail RECORD button. Copy matches `handleRecord()`: writes `bb.saved_signals` in this browser; no in-app list reads it. Backtesting Lab has no Record button.

### HelpModal (apps/web/components/HelpModal.tsx)
**Position:** Centered modal overlay
**Trigger:** ? icon in TopBar (unchanged). Sidebar Help now goes to `/help` instead.

Content (5 accordion sections):
1. **Reading signal cards** — severity 1–10 explanation, direction (no confidence % shown anywhere in the UI as of 2026-12-12, TASK NODATA-CONF-F1 Part 2)
2. **Setting up Telegram alerts** — step by step: find @BlueBeaconBot → /connect [code]
3. **Using the map** — click dots, Global Tension Index explanation
4. **Backtesting** — not available yet; no simulated/illustrative results shown (2026-12-12, TASK NODATA-CONF-F1 Part 1)
5. **Help & feedback** — link to `/help` FAQ (#155)

Close: X button or click outside overlay.

### Help page (`apps/web/app/(dashboard)/help/page.tsx`) + `FeedbackForm.tsx` (#155)
Logged-in `/help` (middleware-protected). 10 FAQ answers from `lib/help-faq.ts` (current classifier / materiality / accuracy / LIVE behavior). Form fields: message, optional email, read-only page context. POST `/api/feedback` → `feedback_submissions`. No live chat.

**2026-11-15 (TASK NQ-2 Part 3):** the `accuracy-history` and `live` FAQ answers no longer describe the removed by-asset table or the removed 48-hour horizon. `accuracy-history` now reads "BBR publishes a performance statistic only when it meets the publication standard described on the Method page." `live` now reads "Each item shows when the source published it and when BBR flagged it." `accuracy-method`'s answer no longer claims "The Accuracy page shows all four horizons." — it now says the page does not display these figures and states the publication standard instead. Mirrored in `apps/backend/src/lib/search-catalog.ts`'s `SEARCH_FAQ_ENTRIES` (kept in sync per #155).

### Breadcrumbs (apps/web/components/layout/Breadcrumbs.tsx) — added 2026-09-26 (claude/230)
Chevron-separated trail (`{label, href?}[]`), last segment non-clickable and truncates on mobile instead of overflowing. On all 10 `(dashboard)` pages; on `/map` it's an absolutely-positioned overlay pill (full-bleed canvas page, no chrome header) instead of inline content. Replaced a plain "Back to X" button on `events/[id]`/`watchlist/[symbol]`. See `docs/brain/06_COMPONENTS.md` §2.5 for the pre-existing header-overlap layout bug this surfaced and fixed on `events/[id]`.

---

### ErrorBoundary (apps/web/components/ErrorBoundary.tsx)
**Type:** React class component (required for componentDidCatch)
**Wraps:** Every major section in dashboard layout

Props:
```typescript
interface Props {
  children: React.ReactNode
  fallback?: React.ReactNode
}
```

Error UI:
- Full dark background (#050914)
- Amber triangle warning icon (Lucide AlertTriangle, 40px)
- "Something went wrong" heading
- "We've been notified and are looking into it."
- "Reload Feed" button → window.location.reload()

On error: console.error only, never expose stack trace to user.

---

### IngestionStatusBanner — removed from public pages, 2026-10-16

The component is deleted. Dashboard, map, and alerts do not show a collection schedule, a last-fetched time, or a paused notice. The event-page fetch timeline stays.

---

### EmptyState (apps/web/components/EmptyState.tsx)
**Reusable empty state for all pages**

Props:
```typescript
interface Props {
  icon: LucideIcon
  title: string
  description: string
  action?: {
    label: string
    href?: string
    onClick?: () => void
  }
}
```

Layout: centered, py-16, icon 48px text-muted opacity-50, title text-primary, description text-secondary text-sm, action button bg-accent.

Usage instances:
- Dashboard: Globe icon + "Monitoring global events"
- Alerts (no rules): Bell icon + "No alert rules yet" + "Create first rule" button
- Watchlist (empty): BarChart2 + "Your watchlist is empty"
- Calendar (no events): Calendar icon + "No high-impact events today"
- events/[id] (not found): Search icon + "Signal not found" + "Return to feed" link

> ⚠️ UPDATED 2026-09-25 — `events/[id]/page.tsx` Deep Dive tab row gains a 5th tab. The
> existing "sources" tab (value unchanged, so any deep link keeps working) is now
> visibly labeled "timeline": same source-article list, now oldest-first with the
> outlet domain shown, backed by `/api/signals/:id`'s reordered `sources`. New
> "related events" tab: reads the same route's new `relatedEvents[]`, each row linking
> to that event's own page with country, shared commodity ticker(s), and a
> reinforcing/conflicting/mixed badge; empty state reads "No related events found."
> instead of hiding the tab. `SignalQuickView.tsx` (the drawer) is intentionally
> untouched — it only shows a briefing excerpt + "View full details" link, and defers
> everything else (sources, historical, related) to this full page.

> ⚠️ UPDATED 2026-10-14 — the drawer now also shows the report count, unique outlets when a domain or source label exists, "Last updated" only for a later update on a merged signal, and up to five headline links from `GET /api/signals/:id`. A failed fetch shows none of those lines. Historical comparisons and related events stay on the full event page. Width unchanged.

---

## 2. SIGNAL COMPONENTS

### SignalCard (apps/web/components/signals/SignalCard.tsx)
**The most-rendered component in the app**

Props:
```typescript
interface SignalCardProps {
  signal: Signal
  variant: 'large' | 'grid' | 'compact'
  onClick?: () => void
}
```

**Large variant** (top of dashboard):
- Source badge (NEWS/GEOPOLITICAL SIGNAL) + Signal ID + timestamp
- Title (h2 size, font-medium text-white)
- Summary paragraph
- Country/Region field (Confidence field removed 2026-12-12, TASK NODATA-CONF-F1 Part 2 — no confidence % shown anywhere in the UI)
- "ANALYZE IMPACT →" button → /events/[signal.id] (new tab; #123 remainder 2026-09-19)
- Price-at-signal row (if price_at_signal populated and signal < 72h):
  "WTI at signal: $84.20 | Now: $87.31 +3.7% ↑ · 4h 23m ago"

**Grid variant** (2-column grid):
- Source + timestamp top row
- Title (2 lines max, line-clamp-2)
- Summary (2 lines max)
- Region + severity tags
- Entire card clickable → /events/[signal.id] (new tab; #123 remainder 2026-09-19)

**Compact variant** (Recent Signal Stream):
- SeverityBadge (number + label; was a plain colored dot until 2026-11-09)
- Timestamp (font-mono)
- Title — its own `<a href="/events/[id]" target="_blank">` since 2026-11-09 (was the whole row)
- Price-move chip, now right after the title (was before it)
- Chevron →
- Live feed is inline in `dashboard/page.tsx`, not this component. Quick-view "View full details" already opened a new tab (`ef73885`). Remaining event-detail clicks (map popup, watchlist Correlated Signals, alerts Recent Matches, NotificationPanel, CommandPalette Signals, event Historical tab) use the same `<a target="_blank" rel="noopener noreferrer">` pattern.

> ⚠️ UPDATED 2026-11-09 (TASK W-COPY Part 6) — the row's title is now the only element that navigates (its own anchor); the rest of the row opens Quick View on click instead of navigating, so Quick View no longer needs a separate affordance click to reach (the pre-existing preview-icon button still works too, as a second path to the same action). Full detail: `docs/brain/06_COMPONENTS.md` §3.1.

**Breaking state** (is_breaking = true):
- Left border: border-l-4 border-danger
- Background: bg-danger-subtle
- "BREAKING" badge prepended to title

**#142 `[Media-Impact]` tag** (`MediaImpactTag.tsx`): shown when `signal.mediaImpactEntity` is set. Compact hover/title on cards; expanded entity + short caveat on the event detail page. Copy is a sourced historical reaction pattern — not a forecast, not a buy/sell. Live dashboard featured / secondary / stream cards render the same tag (those cards are inline in `dashboard/page.tsx`, not `SignalCard`).

> ⚠️ UPDATED 2026-10-01 (W3-P7) — `SignalCard.tsx` and the event-detail Verification block now show "Last updated {timeAgo}" next to the reports count, shown only for merged coverage (`sourcesCount >= 2`) with a real later `updatedAt` than `createdAt` — never "new reports"/"breaking", since `signals.updated_at` can also move for a non-coverage reason (severity-gated AI-briefing backfill). Full detail: `docs/brain/06_COMPONENTS.md` §3.1.

### SignalTable (`apps/web/components/signals/SignalTable.tsx`) — 2026-10-14

Dense table of the already-loaded dashboard feed, toggled against the card list. `hideSummaries` removes the Summary column and keeps horizontal scroll (`min-w-[900px]`, `overflow-x-auto`). The dashboard stores that choice at `bbr.feed.hideSummaries` and shows "Hide summaries" (`data-testid="feed-hide-summaries"`) only in table mode. Above the table, next to "Sorting applies to loaded rows": `N signals loaded · D days · Up U · Down V · Other X` (`tableCountLine` in `lib/signal-table.ts`). When the number is 1 the words are "1 signal loaded" and "1 day" (2026-10-15). Zero stays plural. Days are distinct UTC dates. Direction is the first commodity impact, else the first currency-pair impact. Other is volatile + neutral + no impact. No sentiment number column. Full detail: `docs/brain/06_COMPONENTS.md` §3.12.

---

### SignalChatPanel (apps/web/components/signals/SignalChatPanel.tsx) — #111, `9f2aada`; visual pass 2026-09-12
**Used in:** `(dashboard)/events/[id]/page.tsx`, below Full Analyst Briefing / Impact Breakdown (those sections are not restyled or replaced).

**Why:** let a user ask follow-ups about **this** briefing without turning the page into a general advisor. Grounded generation of the URL-identified signal — not retrieval (D21 / ADR 017, `18_AI_ENGINE.md` §3b). Same #103 buy/sell rule as the briefing, plus personalized-advice refusal.

**How:**
- On mount: GET `/api/signals/:id/chat` (BFF → Fastify). Empty state: designed "Ask a question about this briefing" block (not a 12px caption). History-load failures use `HistoryErrorCode` / `HISTORY_ERROR_COPY` (401 session expired, 403 early-access, 5xx server, network) — not one generic "please reload" sentence.
- Send: optimistic user bubble, POST `{ message }`, spinner matching #108 (`progress_activity` + `animate-spin`), then append `reply`. Rollback the optimistic bubble on 4xx/5xx.
- Errors: `403 chat_early_access_only` → embedded `AccessLimitedModal` ("AI Chat is currently available to early-access members…") instead of the composer. `403 premium_required` → "This feature needs a paid plan." / `429 rate_limited` → today's question limit / `429 rate_limited_burst` → slow down / `503` with a usage-limit message → try tomorrow / other `503 ai_temporarily_unavailable` → temporarily unavailable. Never dump the raw JSON.
- Assistant replies render a "Sources" section of clickable handed URLs when the stored text includes `---SOURCES---`; omitted when empty.
- The answer text itself (`CitedAssistantReply`, 2026-09-12 quality fix) renders through `react-markdown`, `allowedElements={["p","strong","em","ul","ol","li"]}` — same pattern as the briefing render in `events/[id]/page.tsx`. `a`/`img` are deliberately excluded: the Sources `<ul>` above is the only surface allowed to render a real clickable link, so a markdown link the model puts in its answer text renders as plain text, never a link.
- If the signal's `classificationMethod === 'heuristic'`, a note at the top of the panel: "This signal was auto-classified — Claude analysis is temporarily unavailable."
- Always-visible, non-dismissible footer strip under the input: "This assistant explains the signal only — it can't give personalized investment advice."
- Reload must restore history from `signal_chat_messages`. Styling uses working stitch tokens (`text-on-surface`, `text-on-surface-variant`, `text-primary-fixed-dim`) — `text-text-secondary` / `text-muted` / `text-bg-app` do not map in `tailwind.config.ts`. Composer stacks below a 420px container width.

**Availability gate (2026-12-12, TASK NODATA-CONF-F1 Part 3):** `EventDetailClient` only mounts this component when its new `chatAvailable` prop is `true`, set by the server component `EventDetailRest.tsx` via `isSignalChatAvailable()` (exported from the route file). Given fact for this task (Vercel logs, not independently re-checked here): the Vercel project has `NEXT_PUBLIC_API_URL` but not `API_URL`, so this panel used to always mount and its first GET returned a logged 500. See `docs/brain/05_API.md` for the route-side 404 change.

---

### SeverityBadge (apps/web/components/signals/SeverityBadge.tsx)
Props: `{ score: number, size?: 'sm' | 'md' | 'lg' }`

Color map:
```
10: bg-[#EF4444] text-white — "CRITICAL"
9:  bg-[#F97316] text-white — "EXTREME"
8:  bg-[#F59E0B] text-black — "HIGH"
7:  bg-[#EAB308] text-black — "ELEVATED"
1-6: bg-secondary text-muted  — "LOW"/"MEDIUM"
```

Format: "SEV [N]" in small, or "[N]" in large variant.

---

### CommodityChip (apps/web/components/signals/CommodityChip.tsx)
Props: `{ asset: string, direction: Direction, confidence: number, size?: 'sm' | 'md', label?: string }`

Direction color map:
```
up:       bg-success-subtle text-price-up   "USOIL ↑"
down:     bg-danger-subtle  text-price-down "WHEAT ↓"
volatile: bg-warning-subtle text-warning    "XAUUSD ↕"
neutral:  bg-secondary      text-muted      "NGAS –"
```

Both sizes show ticker + direction arrow only. Classifier `confidence` is not visible text (it is the model's self-reported tagging confidence, not a price-direction probability). `aria-label` still includes "model classification confidence {n}%".
Shape: rounded-full pill. **#202 (2026-09-25):** optional `label` prop renders a small uppercase caption above the pill; unset everywhere except `MarketImpactAssessment`'s "Predicted" usage below.

**TASK NQW3-FILTER1 Part 6 (2026-11-24):** two more optional props, `directionShown` and `impactChannel`. Behind `NEXT_PUBLIC_DIRECTION_V3` (off by default): when on and the impact carries a `directionShown`, shows the arrow only for up/down; for "none" shows a plain label ("Supply or shipping risk" / "Demand outlook" / "OPEC+ supply news" / "Policy" / "Direction unclear") instead of an arrow. Off, or the field missing (true today everywhere — nothing populates it yet), renders exactly as before. Full detail: `docs/brain/06_COMPONENTS.md` §3.3.

---

### MarketImpactAssessment (apps/web/components/signals/MarketImpactAssessment.tsx) — #143, #202
**Used in:** event detail aside (`events/[id]/page.tsx`) and `SignalQuickView`. Relabel of the old PROJECTED IMPACT / "Commodity impacts" box — not a new product surface.

Named parts, populated from #141/#142 signal fields: Source confirmation (`official` → "Official statement", `reported` → "Reported claim", `speculative` → "Speculative / unconfirmed"), Novelty (UI buckets only: ≥0.7 "New development", ≥0.3 "Partial update", else "Mostly a repeat/reminder"), Market mechanism (`marketMechanism`), Affected market(s) (existing `commodityImpacts` + `currencyPairImpacts` via `CommodityChip`), Direction, Event category (9-value enum → display name, e.g. `armed_conflict_security` → "Armed Conflict & Security"), Media-Impact tag (reuses `MediaImpactTag` when `mediaImpactEntity` is set). Source confirmation and novelty render nothing when null — no N/A. When mechanism is null and both impact lists are empty, the box shows the exact sourced Caldara & Iacoviello (2022) fallback sentence — not a live GPR number. `isPreview` adds a small note with a link to `/calendar`. No raw classifier-confidence percent in this box.

**#202 (2026-09-25):** the model's static predicted-direction chip and the live "price move since fired" sentence sat next to each other with nothing labeling which was which — they can legitimately disagree (that's the whole point of tracking accuracy) but read as a contradiction. Fix is copy-only: `CommodityChip` gets `label="Predicted"`, the price subtext gets a "Since signal:" prefix. Neither number's underlying computation changed.

Event-detail ANALYSIS tab also has a "Why this signal" `<details>` (below Full Analyst Briefing) when `materialityReasoning` is non-null — raw classifier reasoning, not invented uncertainty copy. SignalQuickView header no longer shows `{n}% confidence`.

> ⚠️ UPDATED 2026-09-28 (#216) — Event-detail ANALYSIS tab gains a "What would change this assessment" section (`data-testid="invalidation-condition"`), directly below "Why this signal" and above Impact Breakdown, rendered only when `signal.invalidationCondition` is non-null. Shows `classifyEvent()`'s new one-sentence falsifiable-fact statement verbatim, no added framing copy. Deliberately Analysis-tab-only — not added to `SignalCard`, the dashboard feed, or `SignalQuickView` (ADR 032/D36 in `10_DECISIONS.md`). Full detail: `docs/brain/06_COMPONENTS.md` §3.5.

`MapSignalPopup` (#179) uses the same null-hidden `sourceConfirmationLabel` in the header badge slot (same wording as this box). No percentage fallback.

> ⚠️ UPDATED 2026-09-26 (market-impact magnitude/time-horizon) — each Affected-market chip on `events/[id]/page.tsx` now shows a real historical-magnitude line ("Events like this have historically moved {asset} by ~{median}% within 24h, based on {n} tracked BBR signals") plus a time-horizon line ("within hours" / "within a day" / "multi-day"), computed server-side in `GET /api/signals/:id` from `signal_outcomes`, gated at `MIN_SAMPLE_SIZE = 20` (same constant as `/v1/accuracy`). Below the gate: "Not enough tracked history for {asset} yet." for most assets, or a Dai/Dai & Zhou (2025) grain-volatility citation specifically for WHEAT/CORN. Uses the median (not mean) of `|actual_pct_change|` — the live distribution is right-skewed enough that the mean overstates a typical move. New standing disclaimer line under Affected market(s): "Historical pattern only — not a prediction or investment advice." `SignalQuickView` doesn't wire the new data yet (still shows only the fallback text there). Full detail: `docs/brain/06_COMPONENTS.md` §3.3b, `docs/brain/05_API.md`.

> ⚠️ UPDATED 2026-09-27 (Phase 2 of #227 — historical-pattern chart) — new `MarketImpactChart.tsx` component: a small `recharts` bar chart of the same per-checkpoint (1h/4h/24h/48h) median % move Phase 1 already computes, rendered next to the magnitude sentence behind a collapsed-by-default `<details>` toggle. No new dependency, no new DB query. Full detail: `docs/brain/06_COMPONENTS.md` §3.3b, `docs/brain/05_API.md`.

> ⚠️ UPDATED 2026-10-10 (`f65439a`) — `signal_outcomes` has a large share of rows (30.6% at 1h, 25.7% at 4h) where the recorded price didn't change at all (usually a closed weekend market); these were previously counted as real zero moves in the magnitude's median/sample size. The magnitude calculation now excludes them from the median and reports them separately as `unchangedCount`; the sentence now ends "…based on {n} tracked BBR signals **with a recorded price change**," with a new line when any were excluded: "{n} other tracked signals had an unchanged recorded price (usually a closed market) and are left out." The "played out {within hours/within a day/multi-day}" time-horizon line was removed — the 48h checkpoint has the largest median move for all 6 tracked assets, so that line always said "multi-day" and carried no information. The Calendar page's per-asset magnitude line and the Watchlist drill-down's price-move sentence got matching wording. Full detail: `docs/brain/06_COMPONENTS.md` §3.3b.

> ⚠️ UPDATED 2026-11-09 (TASK W-COPY Parts 1-3) — the per-row "Across {n} tracked BBR signals that listed {asset}..." sentence no longer renders inline on any row. The sample size now lives once, inside the existing collapsed "View historical pattern" toggle, as a new method-note line next to a new chart title ("Typical size of move after similar signals, up or down") that `MarketImpactChart.tsx` now renders above its bars. The chart's bar colour changed from the brand accent to the muted-text token — it never encoded per-asset direction and still doesn't, so this is a pure colour swap (direction stays on the labelled chip above the chart). "Not enough tracked history for {asset} yet." is now "BBR has not built a history for {asset} yet." (no minimum-sample number either way). The Calendar page's matching sentence and its own new collapsed method-note toggle got the same treatment. Full detail: `docs/brain/06_COMPONENTS.md` §3.3b, §3.10.

> ⚠️ UPDATED 2026-11-09 — once this signal's own outcome exists, `MarketImpactAssessment` shows one small muted line beside the predicted-direction chip, e.g. "Called up. Market: -0.6% after 24 h." (`ownOutcomes` from `GET /api/signals/:id`). No line when the outcome does not exist yet.

> ⚠️ UPDATED 2026-10-10 (`3dc96e6`) — the magnitude sentence drops the "historically moved ... within 24h" framing for a plain observed-fact sentence ("Across {n} tracked BBR signals that listed {asset}, the price {hours} hours after the event time differed from the price at the event time by a median of ~{x}% (up or down)"), and "(usually a closed market)" is corrected to "(a closed market or an unchanged quote)" everywhere it appeared (signal detail, calendar, watchlist drill-down, the price-since-fired subtext). A new second line shows a matched baseline of ordinary price-window moves for the same asset/window, weighted to the tracked signals' start-hour distribution — new `apps/web/lib/price-baseline.ts`, wired into both `GET /api/signals/:id` and `GET /api/market-impact` via `price-baseline-server.ts`, no duplicate query. New standing `MARKET_IMPACT_BASELINE_NOTE` ("These are observed price moves, not a test of cause.") shown once when any asset has one. Full detail: `docs/brain/06_COMPONENTS.md` §3.3b, `docs/brain/05_API.md`.

---

### BreakingAlertBanner (apps/web/components/signals/BreakingAlertBanner.tsx)
**Shows when severity ≥ 9 signal exists in last 4 hours**

Props: `{ signal: Signal, onDismiss: () => void }`

Layout: full-width strip at top of dashboard content area.
- bg-danger text-white
- Pulsing siren icon (Lucide Siren, CSS animation pulse 1s infinite)
- "BREAKING: " (bold) + signal.title
- Time ago right side
- X dismiss button
- Clicking body → /events/[signal.id]

Dismissal stored in sessionStorage. Re-appears for new breaking signals (different ID).

---

> ⚠️ NEW 2026-09-30 (min-sources filter + CSV export) — `FilterBar.tsx` (shared by `/dashboard` and `/map`) gained a "Min reports" select (`FilterBarValue.minSources`, default `1`). Dashboard gained an "Export CSV" button next to `FilterBar` — client-side export of the currently filtered/loaded feed (new `lib/signal-csv.ts`), free for every plan tier. Full detail: `docs/brain/06_COMPONENTS.md`, `docs/brain/05_API.md`.

## 3. LANDING PAGE COMPONENTS

### AccessLimitedModal (apps/web/components/landing/AccessLimitedModal.tsx)
**Already built. Controlled by PROJECT_READY flag.**

Props: None (reads from env var)

Shows when: NEXT_PUBLIC_PROJECT_READY !== 'true' AND user not logged in AND localStorage 'bbr_seat_dismissed' !== 'true'

Content:
- Full-screen overlay (rgba black, backdrop-blur)
- Close X button
- "● Blue Beacon Research" logo
- "Research Access Is Currently Limited" heading
- Subtext about analyst team quality
- Counter: large number (847 default from localStorage)
- Progress bar (counter/1000 * 100%)
- "⚡ 31 analysts joined in the last 24 hours" urgency text
- "Claim Your Research Seat →" button → /signup
- "View the live intelligence feed first" → closes modal

Counter behavior:
- Load from localStorage 'bbr_seat_count' (default 847)
- setInterval every 45–90s (randomized): increment 1–3
- Cap at 999
- Save to localStorage on each increment

---

### Landing page (`apps/web/app/page.tsx`) — 2026-09-20 copy integrity

No separate `components/landing/*` files exist. The public homepage is this server component.

- `dynamic = "force-dynamic"`. `getLatestSignal()` still reads the newest active `signals` row. Public reads use `getRouteSupabaseClients().supabase` (service role when the key is set). Live RLS is `signals_select_authenticated` only; the cookie/anon client returns 0 rows to a logged-out visitor.
- `getHomepageStats()` counts signals with `select("id", { count: "exact", head: true })` in `apps/web/lib/homepage-stats.ts` (`loadHomepageSignalCount`) and renders "N signals tracked". Failures log the Postgrest error.
- CTA overlay: "Sign up to read the full assessment" → `/signup`. Empty state is "Loading the latest signal…" (no Beacon-Alpha / hardcoded example card).
- Track-record section + header/footer links to the existing public `/accuracy` page. **No homepage hit-rate percentage** (deliberate). As of 2026-11-15 (TASK NQ-2 Part 2) the heading is "Check how every item is built", the paragraph says each item links to its source and shows source-published/BBR-fetched/BBR-flagged times (no checkpoint-hour language — `/accuracy` no longer shows checkpoints), and the button text is "See the method" (was "View the accuracy page"). Nav and footer labels for the `/accuracy` link read "Method", not "Accuracy" (Part 2b).
- Removed fabricated lines: 42ms, 100% Verified, 40yr Intel Archive, Encrypted Support, sub-second synthesis.
- Hero `<p>` (#174, 2026-09-20): "Blue Beacon Research — Geopolitical Intelligence for Commodity Traders". Headline unchanged.

---

### LiveSignalPreview (historical spec — not a separate file)

The older spec below described a `components/landing/LiveSignalPreview.tsx` that was never split out. Treat `app/page.tsx` as the source of truth.

Fetches: newest active `signals` row (server, same request as the page)
Shows: Most recent signal title/summary/impacts
Blur: Lower 40% of card blurred with gradient overlay
CTA button: "Sign up to read the full assessment" → /signup

If no signals in DB: "Loading the latest signal…" — no hardcoded example card.

---

### PricingTable (apps/web/components/landing/PricingTable.tsx)
Three-column pricing card grid.

Each card props: `{ tier, price, features[], ctaLabel, ctaHref, highlighted }`

Highlighted card (Analyst, $49): green border, "Most popular" badge.

Founding member banner above cards:
```jsx
<div className="border border-blue-500/30 bg-blue-900/20 rounded-lg p-4 text-center mb-8">
  🔒 Founding Member Offer — First 500 subscribers lock in pricing for life.
  <span className="text-amber-400">312 spots remaining.</span>
</div>
```
(312 is manually updated weekly)

---

## 4. MAP COMPONENTS

### MobileTensionSheet (`components/map/MobileTensionSheet.tsx`) — added 2026-09-23 (#186 Phase 4)

`md:hidden` bottom sheet, replaces the two always-mounted desktop panels below `md` (they were previously unconditional at every viewport, which is why two `w-80` panels used to occlude the entire map on a phone). Tap-to-expand peek header (score, sample size, 24h sparkline, filter icon, chevron) plus an expanded body reusing the exact same tension-bar and intelligence-stream JSX as the desktop panels — owns no data of its own, `map/page.tsx` passes everything down as props. The filter icon opens a separate `md:hidden` bottom modal wrapping the same `<FilterBar>` component the desktop panel uses (verified safe to mount twice — `FilterBar` is a pure controlled component, no internal state). New MapLibre `NavigationControl` (+/- zoom, mobile-only, `bottom-right`, hidden at `md:` via `globals.css`) added alongside the existing `AttributionControl` — justified because phones have no scroll-wheel; no locate control added, no feature in the app reads geolocation.

**2026-09-24 (#186 button/link parity audit):** added an ⓘ "About the Global Tension Index" tap-to-toggle info button + tooltip above the three breakdown bars, mirroring the desktop panel's identical explainer (`map/page.tsx`'s `tensionInfoOpen` state) — the desktop panel has one, this sheet previously didn't. Local `useState` inside `MobileTensionSheet`, not lifted to props, since it's presentational-only state. Note for anyone querying the DOM: the desktop panel's own info button shares the exact same `aria-label="About the Global Tension Index"` — always disambiguate by `offsetParent`/visibility, not just the selector, or you'll grab the hidden desktop instance.

**Doc correction:** the `GlobalTensionIndex` entry below describes a component that does not exist as a separate file — `grep`/`find` confirm no `GlobalTensionIndex.tsx` anywhere in the repo. That whole panel (score, bars, filters) is inline JSX inside `app/(dashboard)/map/page.tsx`'s `MapPage` component, not a standalone component. Leaving the description below as a content reference (it's accurate about what renders) but flagging the file path as stale rather than silently rewriting a section outside this phase's scope.

### GlobalTensionIndex (apps/web/components/map/GlobalTensionIndex.tsx)
**Left panel on /map page**

Displays:
- "GLOBAL TENSION INDEX" label
- Large score number + "LIVE" badge
- Three progress bars: Cyber Warfare %, Kinetic Conflict %, Diplomatic Friction %
- "ACTIVE SENTIMENT" — Bull/Neutral/Bear percentages with colored dots

Calculation (from API /v1/signals?period=24h):
- Kinetic %: signals with event_category='conflict' / total × 100
- Cyber %: signals with event_type containing 'cyber' / total × 100
- Diplomatic %: all other / total × 100
- Bull/Neutral/Bear: aggregated commodity_impacts directions

> ⚠️ UPDATED 2026-08-25 — No separate `GlobalTensionIndex.tsx` component exists; this lives inline in `apps/web/app/(dashboard)/map/page.tsx` (the `tensionMetrics` useMemo + its JSX panel), computed client-side from the already-fetched `liveSignals` via title/eventType regex matching — not a call to `/v1/signals?period=24h`. There's no "LIVE" badge or "ACTIVE SENTIMENT" Bull/Neutral/Bear row in the current build (pre-existing spec/reality gaps, not touched this session). What *did* change this session: an info icon (methodology tooltip, matching `HelpModal.tsx`'s wording) and a real last-24h trend sparkline were added next to the score — see `docs/brain/14_CHANGELOG.md` v0.28.5.
> ⚠️ UPDATED 2026-09-20 (#175) — clicking the "i" still pins `tensionInfoOpen`; `mousedown` outside the button+tooltip now closes it (same pattern as `TopBar.tsx`). CSS `group-hover` preview and the existing methodology sentence are unchanged. No formula added.
> ⚠️ UPDATED 2026-09-26 (`73bcd34`) — **the score/bars/sparkline described above no longer exist at all.** All of it (0-99 score, cyber/kinetic/diplomatic %, 24h sparkline) was a keyword-regex guess from `eventType`/title, not real data — removed per CLAUDE.md's standing "never fabricate data in the UI" rule. Replaced with a real tally: count of active `severity >= 8` signals ("High-Severity Activity — N high-severity events active, of M total"), same threshold as `isUrgent` elsewhere in this file. `MobileTensionSheet`'s peek header and breakdown bars updated to match; `tensionHistory` prop removed. See `docs/brain/14_CHANGELOG.md` v0.104.0.

### Map cluster/point click → Intelligence Stream (`app/(dashboard)/map/page.tsx`) — added 2026-09-26 (`73bcd34`)

Clicking a map cluster now populates the Intelligence Stream sidebar (desktop panel + `MobileTensionSheet`) with every signal in that cluster (`source.getClusterLeaves`), and nudges the zoom-in target toward a more balanced ~5-child split via `getClusterChildren` (capped at 2 adjustment attempts, falls back to the plain `getClusterExpansionZoom()` result). Clicking a single unclustered point does the same for just that signal, alongside the existing popup. New "SHOW ALL" control (both panels) clears the selection back to the normal feed; also clears on filter change or a background map click. `data-testid="map-cluster-click"` on the map container.

**Could not fully verify live** — direct calls to `getClusterExpansionZoom`/`getClusterLeaves`/`getClusterChildren` hang indefinitely against a real cluster in this dev environment (reproducible, unrelated to this change — the pre-existing cluster-click zoom handler used the same API). Single-point click and the "SHOW ALL" clear path verified working at desktop and mobile widths. Full detail: `docs/brain/06_COMPONENTS.md` §3.5g.

### Chokepoints layer (`app/(dashboard)/map/page.tsx`) — added 2026-09-30

A toggleable "Chokepoints" button (top-right of the map, default off) shows/hides a new `chokepoints-layer` GeoJSON circle layer — fixed markers for the 8 entries in the new `packages/shared/src/constants/chokepoints.ts` (`CHOKEPOINTS`: Strait of Hormuz, Strait of Malacca, Suez Canal, Bab-el-Mandeb, Panama Canal, Turkish Straits, Strait of Gibraltar, Danish Straits). Same add-source/add-layer pattern as the existing `signals-heatmap`/`clusters`/`unclustered-point` layers; the toggle uses `setLayoutProperty("chokepoints-layer","visibility",...)` rather than removing/re-adding the layer. Clicking a marker opens a native MapLibre popup with the chokepoint's name and a count of the current filtered signal set (`geolocatedSignalsRef` — same set backing the other map layers) whose `commodityImpacts` share an asset with that chokepoint's `commodities` list AND whose resolved lat/lng is within `CHOKEPOINT_SIGNAL_RADIUS_KM` (500 km, an arbitrary display choice, no source) — distance via a new `haversineDistanceKm()` in `apps/web/lib/geo-coords.ts` (neither that file nor `apps/backend/src/lib/geo-resolver.ts` had a distance helper before this). `CHOKEPOINTS[].commodities` is plain membership in `@blue-beacon-research/shared`'s `COMMODITIES`, type-enforced, sourced per entry (mostly the U.S. EIA "World Oil Transit Chokepoints" report, plus USDA/Panama Canal Authority grain-transit reporting) — see the file's own comments for exact sourcing, including the one entry (Gibraltar) left with no commodities because no source was found. Does not touch severity scoring, add a database table, or change the existing layers' behavior. **Not live-browser-verified** — new toggle/marker/popup rendering and click interaction haven't been clicked through in a real browser. Full detail: `docs/brain/06_COMPONENTS.md` (mirrored), `docs/brain/LIVE_TODO.md`.

**2026-10-01 update (doc claude/278 item 4.6):** the popup's inline matching logic was extracted unchanged into a pure `signalsNearChokepoint()` in new `apps/web/lib/chokepoints.ts` (same `haversineDistanceKm` + commodity-overlap rule; the popup now calls it instead of filtering inline), alongside a new `chokepointDirectionTally()`. A new "Chokepoints" list panel renders under the toggle button when it's on — one real `<button>` row per chokepoint, name + live count + direction split (Up/Down/Volatile/Neutral, non-zero only), or "No commodity link found (no source)" for any chokepoint with an empty `commodities` list (now Gibraltar, Panama Canal, and Turkish Straits — see the same-day `chokepoints.ts` sourcing cleanup in `LIVE_TODO.md`); sorted count desc then name; a row click flies the map to that chokepoint (`map.flyTo`); a static note below reads "Counts are signals within 500 km (a display choice, not a sourced threshold)." `FilterBar` and the dashboard untouched. Not live-browser-verified this session either. Full detail: `docs/brain/06_COMPONENTS.md` §3.5h 2026-10-01 update, `docs/brain/LIVE_TODO.md`.

### Locations list (`components/map/LocationList.tsx`) — added 2026-10-14

Groups the signals already on the map by country. Blank countries are counted and not listed. Country "Global" (any case) is counted the same way and is not a row (2026-10-15). "European Union" stays a row. Desktop shows a Locations panel on the map; mobile opens a bottom sheet the same way as the tension sheet. A country row limits markers to that country and opens the existing signal popup. The Chokepoints section lists every chokepoint with the count inside 500 km and the direction tally. Marker drawing is unchanged. Full detail: `docs/brain/06_COMPONENTS.md`, `docs/brain/LIVE_TODO.md`.

> ⚠️ UPDATED 2026-11-09 (TASK W-COPY Part 5a) — a text input above the country list filters it client-side, case-insensitive contains on the country name; no match shows "No matching locations." instead of an empty list. The Chokepoints list is unaffected. Full detail: `docs/brain/06_COMPONENTS.md` §3.5i.

---

## 5. WATCHLIST COMPONENTS

### CommodityPriceCard (apps/web/components/watchlist/CommodityPriceCard.tsx)
Props: `{ symbol, fullName, category, priceData, activeSignals, isWatchlisted, onToggleWatchlist }`

Sections:
- Top: symbol + full name + category badge + star/bookmark icon
- Price: large font-mono current price
- Change: +/- amount and % (colored)
- Range bar: 7-day high/low visual
- Risk badge: LOW/MEDIUM/HIGH/CRITICAL based on activeSignals.length + severity
- Alert toggle: if alertEnabled, creates alert rule on API
- Mini spark chart: last 30 data points (Recharts AreaChart, 80px height, no axes)

> ⚠️ UPDATED 2026-08-25 — No separate `CommodityPriceCard.tsx` component exists; the card markup lives inline in `apps/web/app/(dashboard)/watchlist/WatchlistClient.tsx`, without the range bar, risk badge, or alert-toggle props described above (pre-existing spec/reality gap, not touched this session). What *did* change this session: cards are now clickable — not previously speced anywhere — navigating to a new `apps/web/app/(dashboard)/watchlist/[symbol]/page.tsx` route with a real 90-day price chart and a correlated-signals timeline with factual price-move stats. See `01_PRODUCT.md` §2.11 and `docs/brain/14_CHANGELOG.md` v0.28.4.
> ⚠️ UPDATED 2026-09-09 (#87 phase 2, `55df380`) — `WatchlistClient.tsx` now covers commodities **and** the 6 forex pairs: its asset list is `[...COMMODITIES, ...FOREX_PAIRS]`, the #89 "My Commodities / Show All" default seeds from `commodities ∪ forex_pairs` (via `useMyPreferences().forexPairs`), and the add-asset dropdown lists all 13. Forex prices come from `/api/prices` (price-syncer already syncs them). The `[symbol]` drill-down still keys off `COMMODITIES` only — a forex card there is degraded (raw label, no matched signals); candidate for phase 3.
> ⚠️ UPDATED 2026-09-09 (#87 phase 4, `accd468`) — the `[symbol]` drill-down now resolves against `FOREX_PAIRS` too: a forex symbol shows its real label ("EUR/USD"), "You follow this" checks `forexPairs`, and the correlated-signals fetch sends a new `?forexPair=` param (mirroring `?commodity=` against `currency_pair_impacts`) so a forex drill-down lists its matched signals. `?commodity=` unchanged. `apps/web` only.
> ⚠️ UPDATED 2026-09-19 (#145) — list page first-paints `COMMODITIES` when there are no user selections (page is never an empty dropdown) and adds a category-chip row to add/remove; the ADD COMMODITY dropdown stays. Drill-down is a **single** price chart with 1M / 6M / 1Y / 3Y / 5Y (1M = 90-day DB series; 6M+ = Yahoo weekly `history-5y`). The two honest 5Y fallback sentences are unchanged. Correlated-signals list still last-90-days.
> ⚠️ UPDATED 2026-10-17 (asset chart markers, price context, positioning panel) — the price chart on the watchlist symbol page draws a labelled marker per signal (severity-band triangle, direction arrow when the signal has one for the asset, hover and focus card). The card shows price at the event and the move since only from existing points, and "Not available on weekly data" on weekly ranges. Weekly ranges now draw markers on the nearest weekly point. A positioning panel (CFTC managed money, 52 weeks) sits below the chart and shows only when `/api/cot` returns rows. New files: `components/assets/ChartEventMarker.tsx`, `ChartMarkerCard.tsx`, `PositioningPanel.tsx`, `lib/chart-markers.ts`, `lib/move-since-event.ts`, `lib/cot.ts`. Full detail: `docs/brain/06_COMPONENTS.md`.
> ⚠️ UPDATED 2026-10-18 (`169cfd7`) — marker "Since then" and "Reports" popovers use plain language. A press inside the popover does not close the hover card. Full detail: `docs/brain/06_COMPONENTS.md`.

> ⚠️ UPDATED 2026-10-18 (`83b6f04`) — neighbouring chart markers drawn closer than 24px merge until every pair is at least 24px apart. The marker label uses the same local date and time as the list under the chart. Full detail: `docs/brain/06_COMPONENTS.md`.

> ⚠️ UPDATED 2026-10-17, same day (WEB-FINISH task) — the "merged above 12 markers, 2% apart" rule above was replaced: markers now merge by real on-screen pixel distance (`MARKER_MERGE_PX = 24`, via `ResizeObserver`), independent of marker count, fixing a false negative where under-12-count clusters never merged despite visually overlapping. Clicking/focusing a merged marker opens a new `ChartMarkerList.tsx` (title/time/link per grouped signal) instead of jumping to attribution. `ChartMarkerCard.tsx` gained two click-to-open info-citation buttons (new `components/ui/InfoCitation.tsx`) on "Since then" and "Reports." The popover text that named a file or a table was replaced on 2026-10-18 (`169cfd7`) with plain language. `PulseTiles.tsx` on this same page gained an optional all-assets mode, now also mounted at the top of the dashboard home (`05_API.md`). Full detail: `docs/brain/06_COMPONENTS.md`.

> ⚠️ UPDATED 2026-10-27 — `PulseTiles.tsx` removed from the dashboard home; a small data set made the tiles look sparse there. It now mounts on the single-asset `[symbol]` watchlist page only. Full detail: `docs/brain/06_COMPONENTS.md`.

> ⚠️ UPDATED 2026-10-15 (pulse tiles) — five tiles under the watchlist symbol header count signals published in the last 24 hours against the prior 24 hours. News-only assets get the same tiles. They do not request a price. Full detail: `docs/brain/06_COMPONENTS.md` §3.7.

> ⚠️ UPDATED 2026-10-14 (news-only watchlist cards and detail pages) — the seven news-only commodities can be added and followed. Their cards and detail pages show signals and "News only (no price feed)", with no sparkline, price, or price chart. Full detail: `docs/brain/06_COMPONENTS.md` §3.7.

> ⚠️ UPDATED 2026-10-14 (weekend-proof watchlist sparkline) — `PriceSparkline` requests `days=7&points=14` and, when every price in that window is the same, shows "No price change in the last 7 days" instead of a row of equal bars. Loading, error+Retry, insufficient, and chart states are unchanged. Full detail: `docs/brain/06_COMPONENTS.md` §3.7.
> ⚠️ UPDATED 2026-10-11 (fix empty price charts for logged-in users, ADR 042/D46) — the sparkline and the drill-down's 1M/6M chart now show "Price history unavailable right now" + Retry on an actual fetch failure, instead of the same "not enough history" text a genuine zero-data response uses. `WatchlistClient`'s `watch`/`isSuggested` state no longer reads `localStorage` during the initial render (was a React hydration-mismatch bug, #418, that briefly showed all 11 default cards) — the grid now shows a 4-card skeleton until hydration completes. Full detail: `docs/brain/06_COMPONENTS.md` §3.7.
> ⚠️ UPDATED 2026-09-25 (#186 mobile-overlap fix) — the list page's floating "+" FAB (`position:fixed bottom-[76px] right-4`) visually overlapped scrolling card content on mobile; it is now `hidden` below `md:` (kept on desktop only). A new "+ Add Asset" header button next to the page title covers the same action on mobile — 44px touch target, focuses/scrolls to the ADD COMMODITY select, visible without scrolling. The #145 category-chip row and the #89 "My Commodities" / "Show All" toggle were both removed — collapsed down to the single ADD COMMODITY dropdown, which already listed every commodity and forex pair. `[data-hint="watchlist_chips"]` now anchors the header block, not chips.

> ⚠️ UPDATED 2026-11-09 (TASK W-COPY Part 5b) — the category-chip row above is back on desktop only (`hidden md:block`), alongside a new "More assets" button that opens the same Add Asset dialog the header button opens. The phone layout is untouched — it still has only the one Add Asset dialog. The "My Commodities"/"Show All" toggle removed above stays removed; not restored. Full detail: `docs/brain/06_COMPONENTS.md` §3.7.
> ⚠️ UPDATED 2026-09-26 (#207/#228 chart attribution, Phase 1 DB-only) — the `[symbol]` drill-down's price chart gained a per-point "what happened around this time" affordance: hover/tap a point → small clickable dot (`data-testid="chart-attribution-trigger"`) → calls `GET /api/signals/attribution` (DB-only scoring: asset match + direction match + recency decay + severity, no external news, no LLM) → results below the chart with a fixed "not a claim this caused the move" framing line, or an explicit no-match message. One-time explanatory banner reuses the existing `bbr_hint_seen_*` localStorage convention from `FeatureHints.tsx`. **UPDATED 2026-09-27** — now shows up to 10 ranked results (was 3), qualifying on same-asset-OR-same-region rather than a minimum score (a same-region high-severity event no longer gets silently hidden); each result now also shows severity; added a header line clarifying the list is ranked by severity, not causation. Full detail: `docs/brain/06_COMPONENTS.md` §3.7, `docs/brain/05_API.md`.

> ⚠️ UPDATED 2026-10-01 (doc 278) — new `DriverBreakdownChart.tsx` component renders a stacked-area "Signal Drivers" chart below the price chart (daily signal counts by `event_category`, client-side-togglable legend, honest empty state for zero-signal assets). A new "Compare with" control overlays a second same-category instrument as a percent-change line on the same price chart (never two absolute price scales on one axis). `COMMODITIES` also gained `XAGUSD` (Silver, `metals`) so every tracked instrument has a watchlist page. Full detail: `docs/brain/06_COMPONENTS.md` §3.7, `docs/brain/05_API.md`.

> ⚠️ NEW 2026-11-24 (TASK CAL-REFRESH-DRIVER-CSV Part 2, `5fb6703`) — `DriverBreakdownChart.tsx` gained an "Export chart data (CSV)" button under its legend, visible only once rows have loaded; exports every fetched row (date/category/count, no percentages) including hidden-legend series and "Other"-folded categories. Full detail: `docs/brain/06_COMPONENTS.md`.

> ⚠️ UPDATED 2026-10-01 (same-day follow-up) — the driver chart fixed 4 issues: an undercounted forex symbol (it read `currency_pair_impacts` only; now reads both impact columns and de-dupes — EURUSD went from 39 shown to the real 287), a rate-limit/DB error rendering as if there were simply no signals (now a distinct "couldn't load" state), the overlay's two percent-change lines starting from different real dates while both reading 0%, and the driver-chart query refetching on every hover/overlay pick (its date range is now memoized). The watchlist page's own signal list/count were checked and were already correct (they query both impact columns). Full detail: `docs/brain/06_COMPONENTS.md` §3.7, `docs/brain/05_API.md`.

> ⚠️ UPDATED 2026-10-02 (follow-up to `808f93c`) — two of the driver-breakdown route's early returns (no Supabase client, unauthenticated in production) previously returned `{ rows: [] }` with no error flag at all, so they still rendered as an honest empty state. Both now carry an `error` value ("unavailable" / "unauthenticated"), and the chart now throws on any `error` response (react-query retries twice) instead of caching it as a success — the failure state gained a "Retry" button, with distinct copy for the signed-out case. The "Uncategorized" note's wording was also corrected: live data (41 of 2,994 signals have an `event_category`) shows it's not just older, pre-category signals missing it, so "recorded before categories were stored" was dropped for a plain "have no event category stored" framing. Full detail: `docs/brain/06_COMPONENTS.md` §3.7, `docs/brain/05_API.md`.

> ⚠️ UPDATED 2026-10-02 (PERS-Pn) — the `[symbol]` drill-down gained a Follow/Following toggle next to the price that adds/removes the symbol from the real watchlist (`user_preferences.watchlist_symbols`, via the existing `useMyPreferences` hook — no new API route), distinct from the pre-existing "You follow this" chip (onboarding preferences, not the watchlist). Logged-out click now round-trips through `/login` back to the same page via a new, validated `redirectedFrom` param on the shared post-auth redirect helper and the OAuth callback route. The task also named a `lib/entitlements.ts` gate (`can()`/`limitFor()`, `watchlist.max_symbols`) — no such file exists anywhere in this repo; not built, flagged instead of fabricated. Full detail: `docs/brain/06_COMPONENTS.md` §3.7, `LIVE_TODO.md`.

---

## 6. SETTINGS COMPONENTS

### ApiKeyRow (apps/web/components/settings/ApiKeyRow.tsx)
Props: `{ apiKey, onDelete }`

Shows: name, prefix (bb_live_abcd...), created date, last used, call count, active toggle, delete button.
Delete: confirm dialog, then DELETE /v1/api-keys/:id.

### NewApiKeyModal (apps/web/components/settings/NewApiKeyModal.tsx)
On create success: shows full key with copy button.
Warning: "This key will not be shown again. Store it securely."
After copy/close: key is masked in list forever.

---

## 7. PAGE COMPONENT STRUCTURE

Each page in (dashboard) follows this pattern:
```tsx
export default function PageName() {
  // 1. Auth check (handled by middleware, but double-check session)
  // 2. Data fetching (useQuery from TanStack Query)
  // 3. Loading state (skeleton components)
  // 4. Error state (ErrorBoundary catches render errors)
  // 5. Empty state (EmptyState component)
  // 6. Main content render
}
```

### BacktestingPage (`apps/web/app/(dashboard)/backtesting/page.tsx` + `apps/web/app/api/backtesting/route.ts`) (2026-09-23, `4651f6c`; results UI disabled 2026-09-28, `18bde16`, #257; mock data deleted 2026-12-12, TASK NODATA-CONF-F1 Part 1)

Scenario simulator form (event/region/commodity/horizon, Popular Simulations cards) over a backtest engine that does not exist yet — backlog #171. **As of 2026-12-12 (TASK NODATA-CONF-F1 Part 1), the mock data is deleted, not just hidden:** both `apps/web/app/api/backtesting/route.ts` and `apps/backend/src/routes/backtesting.ts` had their `mockResult()`/`isDemo` removed and now return `{results: [], available: false}` unconditionally. The page's dead demo-results JSX (stats grid, results table, `SHOW_DEMO_BACKTEST_RESULTS` flag) is deleted too — running a query shows one line, "No backtest results are available yet." The "Backtesting Lab" link is removed from the homepage footer, `Sidebar.tsx`, and both web/backend command-palette catalogs; the page stays reachable by direct URL. This supersedes the 2026-09-28 (#257) and 2026-09-23 (`4651f6c`) fixes, which only hid the demo results behind a flag and removed the fabricated engine name/71% stat, leaving the generator itself live. Lookahead-bias auditing is backlog #215, nothing to audit until #171 exists.

### CalendarPage (`apps/web/app/(dashboard)/calendar/page.tsx`) (2026-09-25)

Added a 7-day tappable day strip (Mon–Sun, reusing the existing `getWeekRangeUTC` boundary so it can never disagree with the "This Week" section) above the event list. Fixes the case where "This Week" shows "No events in this range" while real events sit just outside it in "Upcoming" — tapping a day filters the full (already-loaded, no new API call) event list down to just that date, replacing the This Week/Upcoming split with a single "Events on <date>" section; tapping the active day again, or a "Show all" control, restores the normal split view. No new backend query.

**"Export to Calendar" .ics download (2026-09-25, `a8bace3`):** new header button exports whatever the page is currently showing (day-strip selection if active, else This Week + Upcoming) as a one-time `.ics` file — always respects the active Importance/Country/Category/Timezone filters. Pure client-side RFC5545 generation + `<a download>` Blob, no new endpoint, no library. Labeled as a one-time download, not a live sync. Full detail: `docs/brain/06_COMPONENTS.md` §3.10.

**#227 calendar integration (2026-09-27):** 8 new real EIA (weekly Petroleum Status Report) and USDA (Grain Stocks, Crop Production, WASDE) entries added to `data/economic-calendar.json`. Qualifying events (`Energy`/`Agriculture` category) now show a per-asset historical magnitude sentence (`data-testid="calendar-magnitude-line"`), sourced from new asset-level `GET /api/market-impact` (reuses #227's exact functions/query, no duplication — see `05_API.md`). A one-time, sourced options-implied-volatility educational note (`data-testid="calendar-iv-note"`) sits on the Next High-Impact Event card. **Updated 2026-10-10 (`3dc96e6`):** the magnitude sentence uses the same observed-fact wording as the signal-detail fix, and a second `calendar-magnitude-line` baseline sentence (matched price-window baseline, same wording as the signal-detail baseline line) renders right after it when available. Full detail: `docs/brain/06_COMPONENTS.md` §3.10.
> ⚠️ UPDATED 2026-10-17 (WEB-FINISH task 6) — EIA entries extended through every Wednesday (plus eia.gov's own 2 remaining 2026 holiday shifts) to 2026-12-16; USDA WASDE + Crop Production added for Nov 10 and Dec 10, 2026, both cross-checked against NASS's own PFEI schedule PDF. No Grain Stocks entry added — none scheduled in that window per that same PDF. All 12 EIA rows (new and existing) now carry a visible `creditLine`, "Source: U.S. Energy Information Administration," not just the pre-existing hover tooltip. Full detail: `docs/brain/06_COMPONENTS.md`.

**Copy/sourcing refresh + "Latest official figures" panel (2026-10-27):** page description, footer sourcing note (now reads the sourced-at date from `_meta.sourcedAt`), and the breadcrumb's last crumb renamed "Calendar" → "Week Ahead" (matching the existing h1/nav label). 10 more real rows added — FOMC (Dec 9), ECB (Dec 17), BOJ (Dec 18), US Employment Situation + CPI for Nov 2026/Dec 2026/Jan 2027, and a tentative OPEC+ row for Nov 1 (opec.org's page would not load; sourced from a news report of OPEC's own Oct 4 statement instead, marked tentative). New `OfficialFiguresPanel` (`data-testid="calendar-official-figures"`) shows the latest two EIA crude-stocks and Lower-48 gas-storage readings, shown only when `GET /api/calendar/values` returns rows; no forecast, no color-coded change. The page's other named exported subcomponents — `EventTable`, `OptionsIvNote`, `ScheduleEndNotice`, `WeeklyRhythmRow`, `NextEventChip`, `MyCommoditiesToggle` — are also now documented by name. Full detail: `docs/brain/06_COMPONENTS.md` §3.10.

**OfficialFiguresPanel shows units (2026-10-28):** the latest-figure numbers were unitless ("412.5", "3644"). Added a `unitText` field ("million barrels" / "Bcf") rendered next to the value, e.g. "412.5 million barrels"; the previous-value line is unchanged. Full detail: `docs/brain/06_COMPONENTS.md` §3.10.

**"Subscribe in your calendar app" webcal link (2026-11-04):** new `data-testid="calendar-subscribe-feed"` link next to the existing one-time `.ics` export button — subscribes to new `GET /api/calendar/feed` (see `05_API.md`) so the calendar app keeps it current on its own schedule, instead of a one-off download. Both controls share a `flex-wrap` container so they wrap together at phone width. The existing export button and its logic are unchanged. Full detail: `docs/brain/06_COMPONENTS.md` §3.10.

**Dashboard CSV export button relabeled (2026-10-27):** `apps/web/app/(dashboard)/dashboard/page.tsx`'s export button is now a named `ExportCsvButton` component (same testid, same export logic, passed in as a prop) reading "Export loaded rows (CSV)" instead of "EXPORT CSV". Full detail: `docs/brain/06_COMPONENTS.md` §3.1.

**Bank of England MPC + US PPI rows added (2026-12-13, TASK NODATA-CONF-F1 Part 6):** 3 BoE MPC Rate Decision rows (Dec 17 2026, Feb 4 2027, Mar 18 2027, `bankofengland.co.uk`, 12:00 UK time — a standing convention, since the page gives no time) and 4 US PPI rows (Dec 15 2026, Jan 14 2027, Feb 12 2027, Mar 12 2027, `bls.gov`, 8:30am ET). Same field set as existing ECB/BOJ rows (BoE) and CPI rows (PPI). Full detail: `docs/brain/06_COMPONENTS.md` §3.10.

**Dec 23/30, 2026 EIA rows re-checked (2026-12-13, TASK NODATA-CONF-F1 Part 4):** `eia.gov`'s schedule page still lists no December exception (next one is Jan 15, 2027/MLK Day). Both rows' `timeNote` updated to say so as of the check date; `scheduleStatus`/`lastCheckedAt` left unchanged per the task's scope. Full detail: `docs/brain/06_COMPONENTS.md` §3.10.

**Week-boundary fix, `scheduleStatus`/`lastCheckedAt`, per-category stats panel (2026-11-09, TASK W-CALENDAR):** Fixed the bug where a Sunday visit showed last week's events under "This Week" — the Mon-Sun week math is now a pure, unit-tested `apps/web/lib/calendar-week.ts` instead of untested inline logic. Every event's old optional `status` is now a required `scheduleStatus` ("confirmed"/"tentative"/"unpublished"/"cancelled", new `ScheduleStatusTag`) plus a new required `lastCheckedAt` shown as a "Checked \<date\>" line on every row. The 22x-repeated per-row magnitude/method-note block is removed from `EventTable` and replaced by one collapsed stats panel per event category per section (new `HistoricalContextPanels`) — same underlying numbers, no new stat, no importance tag. 6 new rows added with verified official `sourceUrl`s (UK ONS, Australia ABS, India RBI, IEA x2, OPEC+); the existing Nov 1 OPEC+ row's status fixed from tentative to confirmed now that opec.org's page loads. Full detail: `docs/brain/06_COMPONENTS.md` §3.10, `docs/brain/14_CHANGELOG.md`.

### MapPage recenter control (`apps/web/app/(dashboard)/map/page.tsx`) (2026-09-25, `a8bace3`)

New "recenter" button next to the existing zoom buttons, using MapLibre's `IControl` interface and the page's existing `map.easeTo()` camera method (no hand-rolled camera math) to snap back to the default view/zoom. Unlike the zoom buttons, this one shows on both mobile and desktop — required narrowing the `globals.css` rule that previously hid the entire bottom-right control corner above `md`. Verified at 375px and desktop via Playwright (pan/zoom, click recenter, confirm exact default view returns at both widths). Full detail: `docs/brain/06_COMPONENTS.md` §3.5f.

### Dashboard price-move chip (`apps/web/app/(dashboard)/dashboard/page.tsx`) (2026-09-25, `a8bace3`)

Every Recent Signal Stream row now shows a small 24h price-move chip for its primary asset (or "—" when none can be matched), reusing the same `/api/prices` lookup already used by `PriceTicker`/watchlist — no new price-lookup logic, no new endpoint. Full detail: `docs/brain/06_COMPONENTS.md` §3.1.

### Dashboard featured-card pick + widened-window banner (`apps/web/app/(dashboard)/dashboard/page.tsx`) (2026-09-29)

Featured hero card now picks the API's `justIn[0]` (freshest signal) instead of the old hardcoded `severity >= 8` hunt, falling back to `liveSignals[0]` when there's no `justIn` split. New small text line (`data-testid="window-expanded-line"`, same styling as the existing coverage line) reads "Showing signals from the last {3|7} days — live coverage is still expanding." only when the API widened past a 24h window; hidden otherwise. Full detail: `docs/brain/06_COMPONENTS.md` §3.1, `docs/brain/05_API.md`, `docs/brain/15_INGESTION_PIPELINE.md` §5.4.

### Dashboard infinite scroll (`apps/web/app/(dashboard)/dashboard/page.tsx`, `hooks/useSignalFeed.ts`) (2026-09-29, v0.125.0)

The Recent Signal Stream no longer stops after ~15-40 items. Removed the old 10-at-a-time client-side reveal-throttle; the full loaded list renders directly, and scrolling near the bottom auto-loads the next page via a new `IntersectionObserver`-based sentinel in `useSignalFeed`, with the existing "Load more" button kept as a manual fallback. End-of-list copy now honestly names the earliest signal's date once pagination genuinely exhausts the full set, instead of implying there's no more news. Full detail: `docs/brain/06_COMPONENTS.md` §3.1, `docs/brain/14_CHANGELOG.md` v0.125.0.

### ArchivePage (`apps/web/app/(dashboard)/archive/page.tsx` + `ArchiveClient.tsx`) (2026-09-29, v0.126.0)

Lookup tool, not a priority feed. Filters: date range, `#125` Oil/Grain/Metals desk chips (`DESK_PRESETS`), commodity dropdown, region, keyword (title/summary, 3+ chars). Results from `GET /api/signals?mode=archive` — no severity floor, no recency cutoff, `event_date DESC`, keyset pagination via `useArchiveFeed` (same scroll-sentinel pattern as the feed). `SignalCard` compact + `SignalQuickView`. Sidebar ARCHIVE + Cmd+K. Full detail: `docs/brain/06_COMPONENTS.md`, `docs/brain/14_CHANGELOG.md` v0.126.0.

---

## 7a. PUBLIC PAGES (no auth — outside `(dashboard)`, not in `middleware.ts` `PROTECTED`)

### StatusPage (`apps/web/app/status/page.tsx`) — 2026-10-16

Each row is a name and a state: Operational, Degraded, or Unknown. The detail string is not rendered. Alert Delivery is labeled Alerts. Price History is labeled Prices. Classifier is labeled Analysis. Data Pipeline is labeled Data Sources. A closed daily budget does not by itself mark Classifier, Data Pipeline, or Intelligence Feed Degraded.

### AccuracyPage (apps/web/app/accuracy/page.tsx) (2026-11-15, TASK NQ-2 Part 1)

Rebuilt as a static page: no fetch of `GET /v1/accuracy`, no horizon table, no by-asset
table, no hit-rate/percentage/baseline figure anywhere. The backend route
(`apps/backend/src/routes/accuracy.routes.ts`) is unchanged and still live — this page
simply no longer reads it.

Content, in order: H1 "How BBR works and how to check it"; intro; "What we record on
every item" (source+link, source publish time, BBR fetch time, BBR flag time);
"Our publication standard" (prose rule about sample/period/thresholds/baseline being
stated and a pre-declared test beating the plain baseline — no actual figures); "Method"
(links to `/how-it-works`); "Corrections" (links to `/corrections`).

Server component, same `PublicHeader`/`PublicFooter`/`LegalDisclaimerFooter` shell and
dark-terminal styling as before. No longer `dynamic = "force-dynamic"` (no async data
fetch left on the page). Homepage's track-record section (see below) links here. Built,
not browser-verified.

### HowItWorksPage (apps/web/app/how-it-works/page.tsx) (W2-TRUST, 2026-10-01)

Public research-integrity page — "what we claim, and how you can check it." Server
component, `dynamic = "force-dynamic"`, direct Supabase queries via
`getRouteSupabaseClients()` (same pattern as `getLatestSignal()`/`getHomepageStats()`
on the homepage, no new API route). Reuses `PublicHeader`/`LegalDisclaimerFooter` and
`/accuracy`'s exact dark-token palette — no new colors.

**Stats bar** (`apps/web/lib/how-it-works-stats.ts`): total signals and signals in the
last 7 days are live Supabase counts computed at request time; "sources monitored"
is 30, counted 2026-10-16 from code, not a query — 28 objects in `RSS_FEEDS`
(`apps/backend/src/workers/rss-collector.ts`; `CONFIGURED_RSS_FEED_COUNT` in
`packages/shared/src/constants/ingestion.ts` is 28) plus `OTHER_COLLECTOR_COUNT` 2
(GDELT and GNews). ACLED is not included. A failed query hides that stat rather than rendering 0. The sources caption is "RSS feeds plus other data sources." As of 2026-10-16 (`d165222`), both signal counts use `select("id", { count: "exact", head: true })`. A total of 0 stays hidden. The last-7-days query still filters `created_at`.

**Claim/proof table**: 7 claims (sources-tab links, pause-instead-of-guessing
disclosure, zero headline-placement bonus, confidence-vs-report-count copy,
reports-not-outlets counting, how often calls matched the later price move (2026-11-08, `d44812a`), and — added 2026-10-09 —
what Claude does and does not do: market-impact classification, including an
up/down/volatile reading, and no position, size, or entry/exit recommendation).
The original six were checked against code or live data before being written;
the seventh is backed by `classifyEvent()` and the briefing/chat instructions
(`docs/brain/LIVE_TODO.md`). The original Step 0 table is in that file's W2-TRUST entry.
Laid out as a responsive CSS grid, not an HTML `<table>`, so it never needs horizontal
scroll at phone width. A short **Limits** list follows.

> ⚠️ UPDATED 2026-10-18 (`61773da`) — alerts badge sync is `useSyncUnreadBadge`, with the same behaviour. A rendered probe fails above 4 renders. Full detail: `docs/brain/06_COMPONENTS.md`.

> ⚠️ UPDATED 2026-10-18 (`125bb0a`) — the dashboard home direction tile is labelled "Asset direction votes" and explains that one signal can add several votes. A single asset still shows "Up / Down". Full detail: `docs/brain/06_COMPONENTS.md`.

> ⚠️ UPDATED 2026-10-18 (`c7c0185`) — the ACLED limit line still reads the latest service_health_events row, and now prints a fixed sentence: "connected." or "not connected. Conflict signals use news sources only." No row hides the line. Stored error text is not printed.

> ⚠️ UPDATED 2026-10-17 (WEB-FINISH task 4) — correction: the Limits list's ACLED
> line and keyword-fallback line were static hardcoded text as of ship time, not
> actually checked live against `service_health_events` as the paragraph above used
> to claim. Both are now real request-time queries: `loadAcledState()` reads the
> latest `service_health_events` row for `service = 'acled'`. On 2026-10-17 it echoed
> that row's status and detail; on 2026-10-18 (`c7c0185`) that echo was replaced by
> the two fixed sentences above. `loadKeywordFallbackShare()` computes the real share of last-7-day
> `signals.classification_method = 'heuristic'` vs `'claude'`. Both degrade to an
> honest "unavailable"/"no signals" line on query failure, never a fabricated 0% or
> a stale claim. Full detail: `docs/brain/06_COMPONENTS.md` §3.6a.

**Hard rule**: no accuracy percentage anywhere on this page — links to the existing
`/accuracy` page instead, consistent with that page's own "no homepage hit-rate
percentage" rule. No "novelty scoring," "Confirmed by N sources," "High-Integrity,"
latency figures, buy/sell language, or competitor names (same forbidden-term list as
the rest of the product). Footer link (`app/page.tsx`, Research column) and a
`/how-it-works` entry in `app/sitemap.ts`. Full detail: `docs/brain/06_COMPONENTS.md`
§3.6a, `14_CHANGELOG.md` v0.135.0.

---

## 8. SHARED UI TOKENS (SHADCN COMPONENTS USED)

From shadcn/ui (all code lives in apps/web/components/ui/):
- Button
- Input
- Label
- Card
- Dialog (modals)
- DropdownMenu (user avatar dropdown)
- Select (filter dropdowns)
- Tabs (settings page, alerts page)
- Badge (plan tier, severity)
- Sheet (mobile slide-in panels)
- Toast (success/error notifications)
- Tooltip (icon labels)
- Separator (dividers)
- Skeleton (loading states)
- Form + FormField (react-hook-form integration)
- Accordion (help modal sections)
- Switch (toggles in settings/alerts)

> ⚠️ UPDATED 2026-11-03 (fresh task, no ticket number) — new public, no-auth lead-intake surface: `components/marketing/SubscribeForm.tsx` (homepage placement is a separate follow-up task) and `app/walkthrough/page.tsx`, `app/subscribe/page.tsx`, `app/subscribe/confirmed/page.tsx`, `app/unsubscribe/page.tsx`. Reuses `about/page.tsx`'s and `PublicHeader.tsx`'s existing tokens — no new colour/font/layout. Full detail: `docs/brain/06_COMPONENTS.md` §3.13.

> ⚠️ UPDATED 2026-11-03 (fresh task, no ticket number) — new public, no-login assessment pages: `app/assessments/page.tsx` (list, empty-state noindex) and `app/assessments/[slug]/page.tsx` (Event/Exposure/Evidence/uncertainty/What to watch/Sources blocks, fixed disclaimer footer, a CTA row to `/walkthrough`/`/signup`/`/subscribe` carrying `utm_*`). Its share-card image (`opengraph-image.tsx`) reuses the root OG image's navy palette and brand mark, not the pages' own dark theme. Full detail: `docs/brain/06_COMPONENTS.md` §3.14.

> ⚠️ UPDATED 2026-11-09 (TASK W-AUTH) — new `components/auth/AuthProvider.tsx` + `useAuth()`, mounted in `app/(dashboard)/layout.tsx`, replaces five separate `supabase.auth.getUser()` calls (`TopBar.tsx`, `NotificationConnectPrompt.tsx`, `FirstTouchLogger.tsx`, `ProductTour.tsx`, `useMyPreferences.ts`) with one shared `getSession()` + one profile-row fetch per dashboard page load — Supabase auth logs had shown 399 `/auth/v1/user` calls in 24 hours. `getUser()` stays server-side only. The login page's sign-in button now stays in a full-screen "Signing you in..." state through the post-sign-in redirect instead of flashing back to the form, and `auth/callback/route.ts` defers its signup/session-bookkeeping instrumentation past the redirect via `next/server`'s `after()`. Full detail: `docs/brain/06_COMPONENTS.md` §3.15–3.16.

> ⚠️ UPDATED 2026-11-09 (TASK W2-AUTH Parts 1–2) — `<AuthProvider>` moved from `app/(dashboard)/layout.tsx` to `app/providers.tsx` (mounted once, at the root, for every route). Six more client `getUser()` calls replaced with the shared context (`EventDetailClient.tsx`, `alerts/page.tsx`, `settings/page.tsx`, `onboarding/page.tsx`, `DiscordConnect.tsx`, `FeedbackForm.tsx`); `lib/profile.ts`'s `fetchMyProfile()` keeps its own `getUser()` for its three post-sign-in callers (login/confirm/reset-password), which need an Auth-server-verified check, not a local-storage read. Full detail: `docs/brain/06_COMPONENTS.md` §3.17.

> ⚠️ UPDATED 2026-11-09 (TASK W2-AUTH Parts 3–4) — fixed a profile-fetch retry bug in `AuthProvider.tsx` (a failed fetch used to leave its dedup ref set, so it never retried; now retries up to 3 times with a fixed backoff). Added outage handling: a 5xx/HTML `getSession()` failure (an `AuthUnknownError`, the shape of the 2026-11-09 Cloudflare 522 incident) retries once, shows no vendor/code text, and keeps the existing session rather than signing the user out. GAP: the underlying Cloudflare/Supabase outage cause itself is not fixed or proven by this change. Full detail: `docs/brain/06_COMPONENTS.md` §3.18.
