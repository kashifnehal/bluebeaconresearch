// TASK W3 Part 1 circuit breaker. Evidence 2026-11-11: 3,847 failed
// classifyEvent() calls in 39 hours, all "Your credit balance is too low"
// (HTTP 400, invalid_request_error) — a 400 on this specific error was being
// treated the same as any other request-specific 400 (shouldStopBatch lets
// the batch continue past it), so every remaining event in every batch kept
// hitting the live Anthropic API and failing again, each one writing a
// service_health_events row and feeding one email burst per day. This module
// is an in-process breaker: once the error fires, classifyEvent() skips the
// live API call entirely for a fixed pause instead of retrying on every
// subsequent event.
//
// TASK W4 Part 3, 2026-11-15 — evidence: Anthropic returned "You have reached
// your specified API usage limits. You will regain access on 2026-12-01 at
// 00:00 UTC." against the fixed 30-minute pause, that meant hitting the live
// API roughly every 30 minutes for 17 days straight for a condition that
// cannot clear early. When the error text names a "regain access on <date> at
// <time> UTC" moment, the breaker now opens for that long instead — capped at
// a re-check window so a limit raised ahead of its stated date is still
// noticed, rather than waiting out the full remaining duration blind.

// 2026-12-12: since 2026-12-04 every live call failed with "Your credit balance
// is too low" (no regain date). The old 30-minute no-date pause meant one
// failed live call and a burst of log lines every 30 minutes. The founder
// chose (2026-12-12) to re-check the live API at most once every 4 hours while
// the account cannot be used, and to log the pause at most once every 4 hours.
// 4 hours is the founder's choice, not a researched value. It is used for the
// no-date pause, the cap on a dated pause, and the probe interval. A dated
// "regain access on X" error still pauses only until X when X is sooner.
// The breaker lives in process memory: restarting the workers service clears it.
export const ACCOUNT_LIMIT_RECHECK_MS = 4 * 60 * 60 * 1000;

let pauseMs = ACCOUNT_LIMIT_RECHECK_MS; // pause when no "regain access" date is found.
let recheckMs = ACCOUNT_LIMIT_RECHECK_MS; // cap on a dated pause before one live call is let through again.
let breakerOpenUntil: number | null = null;

// TASK NQW3-FILTER1 Part 10 (2026-11-24) — the breaker's existing recheckMs
// cap only lets a live call through again once recheckMs has fully elapsed,
// AND only if a real event happens to be in flight at that moment (there is
// no dedicated test call) — on a dated multi-week pause (this one regains
// access 2026-12-01) that is a live attempt roughly every 6h, not a cheap
// probe, and one that silently never happens at all on a quiet cycle. This
// adds an explicit, cheap probe path: while paused, at most one
// classifyEvent() call per PROBE_INTERVAL_MS is allowed through as a
// deliberate probe (gated by canAttemptProbe()/recordProbeAttempt() below),
// independent of the recheckMs/dated-pause window. The interval was 60
// minutes until 2026-12-12; it is now ACCOUNT_LIMIT_RECHECK_MS (see above).
let probeIntervalMs = ACCOUNT_LIMIT_RECHECK_MS;
let lastProbeAttemptAt: number | null = null;
// When the last paused-state log line was allowed (shouldLogPausedDeferral).
// null means none since the breaker last opened.
let lastPausedLogAt: number | null = null;

export function setCreditBalanceBreakerPauseMsForTests(ms: number): void {
  pauseMs = ms;
}

export function setCreditBalanceBreakerRecheckMsForTests(ms: number): void {
  recheckMs = ms;
}

export function setCreditBalanceBreakerProbeIntervalMsForTests(ms: number): void {
  probeIntervalMs = ms;
}

export function resetCreditBalanceBreakerForTests(): void {
  breakerOpenUntil = null;
  pauseMs = ACCOUNT_LIMIT_RECHECK_MS;
  recheckMs = ACCOUNT_LIMIT_RECHECK_MS;
  probeIntervalMs = ACCOUNT_LIMIT_RECHECK_MS;
  lastProbeAttemptAt = null;
  lastPausedLogAt = null;
}

export function isCreditBalanceBreakerOpen(now: number = Date.now()): boolean {
  return breakerOpenUntil !== null && now < breakerOpenUntil;
}

/**
 * Returns the epoch ms Anthropic's own error text names as the moment access
 * resumes ("... You will regain access on 2026-12-01 at 00:00 UTC."), or null
 * when the message has no such date, the date can't be parsed, or it's
 * already in the past. Literal field extraction for this one exact wording,
 * not a general-purpose date parser.
 */
export function parseRegainAccessTime(
  message: string | null | undefined,
  now: number = Date.now(),
): number | null {
  const match = String(message ?? "").match(
    /regain access on (\d{4})-(\d{2})-(\d{2}) at (\d{2}):(\d{2}) UTC/i,
  );
  if (!match) return null;
  const [, year, month, day, hour, minute] = match;
  const resumeAt = Date.UTC(Number(year), Number(month) - 1, Number(day), Number(hour), Number(minute));
  if (!Number.isFinite(resumeAt) || resumeAt <= now) return null;
  return resumeAt;
}

/**
 * Opens the breaker starting at `now`. When `message` names a "regain access
 * on ..." date, the pause is the time remaining until it, capped at
 * `recheckMs` so a dated pause still lets one live call through every
 * `recheckMs` to notice an early-raised limit. Falls back to the fixed
 * `pauseMs` when no date is found. Returns true only when the breaker was not
 * already open, so the caller logs exactly one health event for the pause
 * start rather than one per failed call.
 */
export function openCreditBalanceBreaker(
  message?: string | null,
  now: number = Date.now(),
): boolean {
  const alreadyOpen = isCreditBalanceBreakerOpen(now);
  const resumeAt = parseRegainAccessTime(message, now);
  const windowMs = resumeAt !== null ? Math.min(resumeAt - now, recheckMs) : pauseMs;
  breakerOpenUntil = now + windowMs;
  // TASK NQW3-FILTER1 Part 10 — every open (the first one, and a probe that
  // just failed) counts as using up this moment's probe slot, so the NEXT
  // probe is only allowed PROBE_INTERVAL_MS after this failure, not
  // immediately on the very next call — otherwise a second event arriving
  // seconds after the first failure would itself be let through as a
  // "probe" instead of being deferred like every other call in between.
  lastProbeAttemptAt = now;
  if (!alreadyOpen) lastPausedLogAt = null;
  return !alreadyOpen;
}

/** The time the current pause window ends, for logging — not the parsed regain-access date itself when that's past the re-check cap. */
export function getCreditBalanceBreakerResumeAt(): number | null {
  return breakerOpenUntil;
}

/**
 * Clears the breaker once its pause window has elapsed. Returns true only
 * the first time this observes the expiry (i.e. the breaker just closed),
 * so the caller logs exactly one health event for the resume rather than
 * one per skipped call while already closed.
 */
export function closeCreditBalanceBreakerIfExpired(now: number = Date.now()): boolean {
  if (breakerOpenUntil === null) return false;
  if (now < breakerOpenUntil) return false;
  breakerOpenUntil = null;
  lastProbeAttemptAt = null;
  lastPausedLogAt = null;
  return true;
}

/**
 * True only while the breaker is open AND at least PROBE_INTERVAL_MS has
 * passed since the last probe attempt (or none has ever been made). Does
 * NOT itself record the attempt — call recordProbeAttempt() before making
 * the actual live call, so a slow or concurrent call can't let two probes
 * through inside the same interval.
 */
export function canAttemptProbe(now: number = Date.now()): boolean {
  if (!isCreditBalanceBreakerOpen(now)) return false;
  return lastProbeAttemptAt === null || now - lastProbeAttemptAt >= probeIntervalMs;
}

export function recordProbeAttempt(now: number = Date.now()): void {
  lastProbeAttemptAt = now;
}

/** Call only after a probe attempt's live call actually succeeded. Fully clears the breaker, including the probe timer, so the next real failure starts a fresh pause. */
export function closeCreditBalanceBreakerAfterProbe(): void {
  breakerOpenUntil = null;
  lastProbeAttemptAt = null;
  lastPausedLogAt = null;
}

/**
 * Gates the console line printed when a call is deferred because the breaker
 * is open. True the first time it is called after the breaker opens, then at
 * most once per ACCOUNT_LIMIT_RECHECK_MS while it stays open; the clock resets
 * when the breaker closes. Each true answer counts as the one allowed line, so
 * callers must call it only when they are about to print. Returns true when
 * the breaker is not open (nothing to quiet). Only the log line is gated: the
 * caller still defers or stops its batch exactly as before.
 */
export function shouldLogPausedDeferral(now: number = Date.now()): boolean {
  if (!isCreditBalanceBreakerOpen(now)) return true;
  if (lastPausedLogAt !== null && now - lastPausedLogAt < ACCOUNT_LIMIT_RECHECK_MS) return false;
  lastPausedLogAt = now;
  return true;
}

/**
 * For the collectors' "classifyEvent deferred ... stopping batch for this
 * cycle" line: credit_balance_paused goes through shouldLogPausedDeferral();
 * every other reason (for example the daily budget, budget_closed) logs every
 * time, as before.
 */
export function shouldLogDeferralStop(
  deferReason: string | undefined,
  now: number = Date.now(),
): boolean {
  if (deferReason !== "credit_balance_paused") return true;
  return shouldLogPausedDeferral(now);
}
