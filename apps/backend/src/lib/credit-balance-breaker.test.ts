// TASK NQW3-FILTER1 Part 10 — pure, injected-clock tests for the probe
// mechanism added to the credit-balance circuit breaker. Integration-level
// tests (classifyEvent with a fake client, real short sleeps) live in
// claude.service.test.ts, next to the existing breaker tests.
import assert from "node:assert/strict";
import {
  resetCreditBalanceBreakerForTests,
  setCreditBalanceBreakerProbeIntervalMsForTests,
  setCreditBalanceBreakerRecheckMsForTests,
  ACCOUNT_LIMIT_RECHECK_MS,
  shouldLogPausedDeferral,
  shouldLogDeferralStop,
  getCreditBalanceBreakerResumeAt,
  isCreditBalanceBreakerOpen,
  openCreditBalanceBreaker,
  canAttemptProbe,
  recordProbeAttempt,
  closeCreditBalanceBreakerAfterProbe,
  closeCreditBalanceBreakerIfExpired,
  parseRegainAccessTime,
} from "./credit-balance-breaker.js";

/** A dated usage-limit message 17 days out — matches the real production message shape. Its window is capped at recheckMs (default 4h since 2026-12-12). */
function datedUsageLimitMessage(now: number): string {
  const farFuture = new Date(now + 17 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  return `You have reached your specified API usage limits. You will regain access on ${farFuture} at 00:00 UTC.`;
}

function runTest(name: string, fn: () => void) {
  try {
    fn();
    console.log(`✔ ${name}`);
  } catch (err) {
    console.error(`✖ ${name}`);
    console.error(err);
    process.exitCode = 1;
  }
}

runTest("canAttemptProbe: false when the breaker is closed", () => {
  resetCreditBalanceBreakerForTests();
  assert.equal(canAttemptProbe(1_000), false);
});

runTest("canAttemptProbe: false for the first 4 hours after the breaker opens (paused state makes no call inside the interval)", () => {
  resetCreditBalanceBreakerForTests();
  const t0 = 1_000_000;
  openCreditBalanceBreaker("Your credit balance is too low to access the Claude API.", t0);
  assert.equal(isCreditBalanceBreakerOpen(t0 + 1), true);
  assert.equal(canAttemptProbe(t0 + 1), false, "1ms after open");
  assert.equal(canAttemptProbe(t0 + 59 * 60 * 1000), false, "59 minutes after open");
  assert.equal(canAttemptProbe(t0 + (3 * 60 + 59) * 60 * 1000), false, "3h59m after open");
});

runTest("canAttemptProbe: true once 4 hours have passed since the breaker opened (one probe per interval)", () => {
  resetCreditBalanceBreakerForTests();
  // The default re-check cap equals the probe interval (both 4h), so the
  // breaker would close by its own window at 4h. A longer cap keeps it open
  // here so the probe path itself is exercised.
  setCreditBalanceBreakerRecheckMsForTests(8 * 60 * 60 * 1000);
  const t0 = 1_000_000;
  openCreditBalanceBreaker(datedUsageLimitMessage(t0), t0);
  const probeTime = t0 + ACCOUNT_LIMIT_RECHECK_MS;
  assert.equal(canAttemptProbe(probeTime), true);
});

runTest("recordProbeAttempt + canAttemptProbe: at most one probe per interval, using a configurable interval for fast tests", () => {
  resetCreditBalanceBreakerForTests();
  setCreditBalanceBreakerProbeIntervalMsForTests(100);
  const t0 = 1_000_000;
  openCreditBalanceBreaker("Your credit balance is too low to access the Claude API.", t0);
  assert.equal(canAttemptProbe(t0 + 50), false);
  assert.equal(canAttemptProbe(t0 + 100), true);
  recordProbeAttempt(t0 + 100);
  assert.equal(canAttemptProbe(t0 + 150), false, "a second probe must not be allowed right after the first");
  assert.equal(canAttemptProbe(t0 + 200), true, "allowed again a full interval after the last attempt");
});

runTest("closeCreditBalanceBreakerAfterProbe: a successful probe fully closes the breaker, including the probe timer", () => {
  resetCreditBalanceBreakerForTests();
  const t0 = 1_000_000;
  openCreditBalanceBreaker("Your credit balance is too low to access the Claude API.", t0);
  recordProbeAttempt(t0 + 60 * 60 * 1000);
  closeCreditBalanceBreakerAfterProbe();
  assert.equal(isCreditBalanceBreakerOpen(t0 + 60 * 60 * 1000 + 1), false, "breaker is closed");
  // A fresh open right after must behave like the very first open (its own
  // new probe interval), not inherit the old probe timer.
  openCreditBalanceBreaker("Your credit balance is too low to access the Claude API.", t0 + 60 * 60 * 1000 + 1);
  assert.equal(canAttemptProbe(t0 + 60 * 60 * 1000 + 2), false, "the new open resets the probe clock");
});

runTest("a failed probe keeps the breaker open (openCreditBalanceBreaker re-extends the pause)", () => {
  resetCreditBalanceBreakerForTests();
  setCreditBalanceBreakerRecheckMsForTests(8 * 60 * 60 * 1000);
  const t0 = 1_000_000;
  openCreditBalanceBreaker(datedUsageLimitMessage(t0), t0);
  const probeTime = t0 + ACCOUNT_LIMIT_RECHECK_MS;
  assert.equal(canAttemptProbe(probeTime), true);
  recordProbeAttempt(probeTime);
  // Probe fails -> classifyEvent's catch calls openCreditBalanceBreaker again.
  openCreditBalanceBreaker(datedUsageLimitMessage(probeTime), probeTime);
  assert.equal(isCreditBalanceBreakerOpen(probeTime + 1), true, "still open after the failed probe");
  assert.equal(canAttemptProbe(probeTime + 1), false, "next probe is not due for another full interval");
});

runTest("closeCreditBalanceBreakerIfExpired: also clears the probe timer so a fresh pause starts its own clock", () => {
  resetCreditBalanceBreakerForTests();
  const t0 = 1_000_000;
  openCreditBalanceBreaker("Your credit balance is too low to access the Claude API.", t0); // pauseMs default 4h
  const expiry = t0 + ACCOUNT_LIMIT_RECHECK_MS;
  assert.equal(closeCreditBalanceBreakerIfExpired(expiry), true);
  openCreditBalanceBreaker("Your credit balance is too low to access the Claude API.", expiry + 1);
  assert.equal(canAttemptProbe(expiry + 2), false, "fresh open, probe clock restarted");
});

// ── parseRegainAccessTime (exercised again here for the "no throw" requirement) ──

runTest("parseRegainAccessTime: usage-limit text is parsed for the date without throwing, for well-formed and malformed text alike", () => {
  const now = 1_700_000_000_000;
  assert.equal(
    parseRegainAccessTime(
      "You have reached your specified API usage limits. You will regain access on 2026-12-01 at 00:00 UTC.",
      now,
    ),
    Date.UTC(2026, 11, 1, 0, 0),
  );
  assert.doesNotThrow(() => parseRegainAccessTime(undefined, now));
  assert.doesNotThrow(() => parseRegainAccessTime(null, now));
  assert.doesNotThrow(() => parseRegainAccessTime("", now));
  assert.doesNotThrow(() => parseRegainAccessTime("not a date at all", now));
  assert.doesNotThrow(() => parseRegainAccessTime("regain access on not-a-date at 00:00 UTC", now));
  assert.equal(parseRegainAccessTime("no date here", now), null);
});

// ── 2026-12-12: 4-hour account-limit re-check and quiet paused logs ──

const H = 60 * 60 * 1000;
const M = 60 * 1000;
const CREDIT_MSG = "Your credit balance is too low to access the Anthropic API. Please go to Plans & Billing to upgrade or purchase credits.";

function dated(now: number, msAhead: number): string {
  const d = new Date(now + msAhead);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `You have reached your specified API usage limits. You will regain access on ${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())} at ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())} UTC.`;
}

runTest("ACCOUNT_LIMIT_RECHECK_MS is 4 hours", () => {
  assert.equal(ACCOUNT_LIMIT_RECHECK_MS, 4 * H);
});

runTest("credit-balance error with no date: no live call at 3h59m, one live call allowed at 4h0m", () => {
  resetCreditBalanceBreakerForTests();
  const t0 = Date.UTC(2026, 11, 4, 0, 20);
  openCreditBalanceBreaker(CREDIT_MSG, t0);
  const at359 = t0 + 3 * H + 59 * M;
  // classifyEvent's gate: closeIfExpired -> live call; open && !canAttemptProbe -> deferred.
  assert.equal(closeCreditBalanceBreakerIfExpired(at359), false);
  assert.equal(isCreditBalanceBreakerOpen(at359), true);
  assert.equal(canAttemptProbe(at359), false, "no probe at 3h59m");
  const at4 = t0 + 4 * H;
  assert.equal(closeCreditBalanceBreakerIfExpired(at4), true, "the pause ends at 4h, so the next call is live");
  assert.equal(isCreditBalanceBreakerOpen(at4), false);
  // That one call fails again -> the breaker re-opens for another 4h.
  assert.equal(openCreditBalanceBreaker(CREDIT_MSG, at4), true);
  assert.equal(isCreditBalanceBreakerOpen(at4 + 1), true, "only one live call; the next is deferred again");
  assert.equal(canAttemptProbe(at4 + 1), false);
});

runTest("dated error that regains access in 2h: the pause ends at 2h", () => {
  resetCreditBalanceBreakerForTests();
  const t0 = Date.UTC(2026, 11, 12, 10, 0);
  openCreditBalanceBreaker(dated(t0, 2 * H), t0);
  assert.equal(getCreditBalanceBreakerResumeAt(), t0 + 2 * H);
  assert.equal(isCreditBalanceBreakerOpen(t0 + 2 * H - 1), true);
  assert.equal(isCreditBalanceBreakerOpen(t0 + 2 * H), false);
});

runTest("dated error that regains access in 3 days: the pause ends at 4h", () => {
  resetCreditBalanceBreakerForTests();
  const t0 = Date.UTC(2026, 11, 12, 10, 0);
  openCreditBalanceBreaker(dated(t0, 3 * 24 * H), t0);
  assert.equal(getCreditBalanceBreakerResumeAt(), t0 + 4 * H);
  assert.equal(isCreditBalanceBreakerOpen(t0 + 4 * H - 1), true);
  assert.equal(isCreditBalanceBreakerOpen(t0 + 4 * H), false);
});

runTest("shouldLogPausedDeferral: true once, false within 4h, true again at 4h, true right after close-and-reopen", () => {
  resetCreditBalanceBreakerForTests();
  // A long cap so the breaker stays open past 4h and only the log clock is tested.
  setCreditBalanceBreakerRecheckMsForTests(24 * H);
  const t0 = Date.UTC(2026, 11, 12, 0, 0);
  openCreditBalanceBreaker(dated(t0, 3 * 24 * H), t0);
  assert.equal(shouldLogPausedDeferral(t0 + 1), true, "first call after open");
  assert.equal(shouldLogPausedDeferral(t0 + 2), false);
  assert.equal(shouldLogPausedDeferral(t0 + 30 * M), false);
  assert.equal(shouldLogPausedDeferral(t0 + 1 + 4 * H - 1), false, "just under 4h after the logged line");
  assert.equal(shouldLogPausedDeferral(t0 + 1 + 4 * H), true, "4h after the logged line");
  assert.equal(shouldLogPausedDeferral(t0 + 1 + 4 * H + 1), false);
  // Close (successful probe) and reopen: the clock resets.
  closeCreditBalanceBreakerAfterProbe();
  openCreditBalanceBreaker(CREDIT_MSG, t0 + 5 * H);
  assert.equal(shouldLogPausedDeferral(t0 + 5 * H + 1), true, "right after reopen");
  assert.equal(shouldLogPausedDeferral(t0 + 5 * H + 2), false);
  // Close by expiry and reopen: also resets.
  resetCreditBalanceBreakerForTests();
  openCreditBalanceBreaker(CREDIT_MSG, t0);
  assert.equal(shouldLogPausedDeferral(t0 + 1), true);
  assert.equal(closeCreditBalanceBreakerIfExpired(t0 + 4 * H), true);
  openCreditBalanceBreaker(CREDIT_MSG, t0 + 4 * H);
  assert.equal(shouldLogPausedDeferral(t0 + 4 * H + 1), true, "right after expiry close and reopen");
});

runTest("shouldLogDeferralStop: budget_closed (daily cap) logs every time; credit_balance_paused is gated", () => {
  resetCreditBalanceBreakerForTests();
  const t0 = Date.UTC(2026, 11, 12, 0, 0);
  openCreditBalanceBreaker(CREDIT_MSG, t0);
  for (let i = 1; i <= 5; i++) {
    assert.equal(shouldLogDeferralStop("budget_closed", t0 + i), true, `budget_closed call ${i}`);
    assert.equal(shouldLogDeferralStop("spend_limit", t0 + i), true, `spend_limit call ${i}`);
  }
  assert.equal(shouldLogDeferralStop("credit_balance_paused", t0 + 10), true, "first paused line");
  assert.equal(shouldLogDeferralStop("credit_balance_paused", t0 + 11), false, "second paused line is quiet");
  assert.equal(shouldLogDeferralStop("budget_closed", t0 + 12), true, "budget_closed still logs while paused lines are quiet");
});
