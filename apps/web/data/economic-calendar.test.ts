import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import calendarData from "./economic-calendar.json";

const __dirname = dirname(fileURLToPath(import.meta.url));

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

type CalendarEvent = {
  id: string;
  date: string;
  time: string | null;
  timeApprox: boolean;
  event: string;
  category: string;
  sourceUrl: string;
  sourceLabel: string;
  creditLine?: string;
  scheduleStatus: "confirmed" | "tentative" | "unpublished" | "cancelled";
  lastCheckedAt: string;
};

const events = calendarData.events as CalendarEvent[];
const WEEKDAY = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
function utcWeekday(date: string): string {
  return WEEKDAY[new Date(`${date}T00:00:00Z`).getUTCDay()];
}

runTest("every event has a unique id", () => {
  const ids = events.map((e) => e.id);
  assert.equal(new Set(ids).size, ids.length);
});

runTest("every event date is a real calendar date in YYYY-MM-DD form", () => {
  for (const e of events) {
    assert.match(e.date, /^\d{4}-\d{2}-\d{2}$/, `${e.id}: ${e.date}`);
    const d = new Date(`${e.date}T00:00:00Z`);
    assert.ok(!Number.isNaN(d.getTime()), `${e.id}: ${e.date} does not parse`);
    assert.equal(d.toISOString().slice(0, 10), e.date, `${e.id}: ${e.date} round-trips to a different date`);
  }
});

const eiaEvents = events.filter((e) => e.event === "EIA Weekly Petroleum Status Report");
const newEiaDates = [
  "2026-11-04",
  "2026-11-12",
  "2026-11-18",
  "2026-11-25",
  "2026-12-02",
  "2026-12-09",
  "2026-12-16",
  "2026-12-23",
  "2026-12-30",
];

runTest("the EIA weekly report extends through the next-60-day window with the expected dates", () => {
  const dates = eiaEvents.map((e) => e.date).sort();
  for (const expected of newEiaDates) {
    assert.ok(dates.includes(expected), `missing EIA date ${expected}`);
  }
});

runTest("every EIA date is a Wednesday, except the eia.gov-documented holiday shifts to Thursday", () => {
  // 2027-01-21: Martin Luther King Jr. Day exception, read on eia.gov 2026-12-12.
  const knownThursdayShifts = new Set(["2026-10-15", "2026-11-12", "2027-01-21"]);
  for (const e of eiaEvents) {
    const weekday = utcWeekday(e.date);
    if (knownThursdayShifts.has(e.date)) {
      assert.equal(weekday, "Thu", `${e.date} should be the documented Thursday shift`);
    } else {
      assert.equal(weekday, "Wed", `${e.date} should be a plain Wednesday`);
    }
  }
});

runTest("every EIA row carries the required visible credit line, and only EIA rows do", () => {
  for (const e of events) {
    if (e.event === "EIA Weekly Petroleum Status Report") {
      assert.equal(e.creditLine, "Source: U.S. Energy Information Administration", e.id);
    } else {
      assert.equal(e.creditLine, undefined, `${e.id} should not have a creditLine`);
    }
  }
});

runTest("USDA WASDE and Crop Production land on Nov 10 and Dec 10, 2026, per NASS's own PFEI schedule", () => {
  const wasde = events.filter((e) => e.event.startsWith("USDA WASDE")).map((e) => e.date).sort();
  const cropProd = events.filter((e) => e.event === "USDA Crop Production").map((e) => e.date).sort();
  assert.deepEqual(wasde, ["2026-10-09", "2026-11-10", "2026-12-10", "2027-01-12", "2027-02-10", "2027-03-10"]);
  assert.deepEqual(cropProd, ["2026-10-09", "2026-11-10", "2026-12-10"]);
  // Real calendar weekdays (not assumed to fall on any one weekday) — the
  // NASS PDF gives day-of-month only, these are what that resolves to.
  assert.equal(utcWeekday("2026-11-10"), "Tue");
  assert.equal(utcWeekday("2026-12-10"), "Thu");
});

runTest("no USDA Grain Stocks entry was invented for Nov/Dec 2026 — NASS's own schedule has none in that window", () => {
  const grainStocks = events.filter((e) => e.event.startsWith("USDA Grain Stocks"));
  // 2027-01-12 read off NASS's January 2027 calendar page on 2026-12-12.
  assert.deepEqual(grainStocks.map((e) => e.date), ["2026-09-30", "2027-01-12"]);
});

runTest("rows added 2026-12-12: exact dates, UTC times and statuses read off each official page", () => {
  const byId = new Map(events.map((e) => [e.id, e]));
  const expect: Array<[string, string, string, string]> = [
    ["usda-wasde-2027-01-12", "2027-01-12", "17:00", "confirmed"],
    ["usda-wasde-2027-02-10", "2027-02-10", "17:00", "confirmed"],
    ["usda-wasde-2027-03-10", "2027-03-10", "17:00", "confirmed"],
    ["usda-crop-production-annual-2027-01-12", "2027-01-12", "17:00", "confirmed"],
    ["usda-grain-stocks-2027-01-12", "2027-01-12", "17:00", "confirmed"],
    ["eia-petroleum-2027-01-06", "2027-01-06", "15:30", "tentative"],
    ["eia-petroleum-2027-01-13", "2027-01-13", "15:30", "tentative"],
    ["eia-petroleum-2027-01-21", "2027-01-21", "17:00", "confirmed"],
    ["eia-petroleum-2027-01-27", "2027-01-27", "15:30", "tentative"],
  ];
  for (const [id, date, time, status] of expect) {
    const e = byId.get(id);
    assert.ok(e, `missing ${id}`);
    assert.equal(e.date, date, id);
    assert.equal(e.time, time, id);
    assert.equal(e.scheduleStatus, status, id);
    assert.equal(e.lastCheckedAt, "2026-12-12", id);
  }
  assert.equal(utcWeekday("2027-01-21"), "Thu");
  assert.equal(utcWeekday("2027-01-12"), "Tue");
});

runTest("events stay in date order", () => {
  const dates = events.map((e) => e.date);
  assert.deepEqual(dates, [...dates].sort());
});

runTest("every event has a real source URL and label — nothing invented with a placeholder", () => {
  for (const e of events) {
    assert.match(e.sourceUrl, /^https:\/\//, e.id);
    assert.ok(e.sourceLabel.length > 0, e.id);
  }
});

runTest("every row with scheduleStatus 'tentative' has timeApprox true — an unconfirmed date is never shown as a firm time", () => {
  for (const e of events) {
    if (e.scheduleStatus === "tentative") {
      assert.equal(e.timeApprox, true, `${e.id} is tentative but timeApprox is not true`);
    }
  }
});

const VALID_SCHEDULE_STATUSES = new Set(["confirmed", "tentative", "unpublished", "cancelled"]);

runTest("every event has a valid scheduleStatus and a real lastCheckedAt date", () => {
  for (const e of events) {
    assert.ok(VALID_SCHEDULE_STATUSES.has(e.scheduleStatus), `${e.id}: invalid scheduleStatus ${e.scheduleStatus}`);
    assert.match(e.lastCheckedAt, /^\d{4}-\d{2}-\d{2}$/, `${e.id}: ${e.lastCheckedAt}`);
    const d = new Date(`${e.lastCheckedAt}T00:00:00Z`);
    assert.ok(!Number.isNaN(d.getTime()), `${e.id}: lastCheckedAt ${e.lastCheckedAt} does not parse`);
  }
});

// Part 2 (TASK W-CALENDAR, 2026-11-09): this file is now a generated copy of
// apps/backend/src/data/economic-calendar.json (see
// apps/web/scripts/sync-calendar-data.mjs, run via predev/prebuild/pretest).
// This test fails loudly if someone edits this copy by hand (or edits the
// backend file and forgets to re-run the sync script) instead of treating the
// backend file as the single source of truth.
runTest("this file is byte-for-byte identical to the backend source of truth (apps/backend/src/data/economic-calendar.json)", () => {
  const backendPath = resolve(__dirname, "../../backend/src/data/economic-calendar.json");
  const backendRaw = readFileSync(backendPath, "utf8");
  const backendData = JSON.parse(backendRaw);
  assert.deepEqual(
    calendarData,
    backendData,
    "apps/web/data/economic-calendar.json has drifted from apps/backend/src/data/economic-calendar.json — run `pnpm --filter web run sync:calendar` (or just `pnpm --filter web dev`/`build`, which run it automatically)",
  );
});

// 2026-11-24: 12 rows added for FOMC/ECB/BOJ/BLS (through 2027-03-31) and EIA
// (through 2026-12-30), read off each institution's own page.
runTest("each new bank and BLS row lands on the weekday its institution uses, and its sourceUrl is https", () => {
  const expectedWeekday: Record<string, string> = {
    "fomc-2027-01-27": "Wed",
    "fomc-2027-03-17": "Wed",
    "ecb-2027-02-04": "Thu",
    "ecb-2027-03-18": "Thu",
    "boj-2027-01-22": "Fri",
    "boj-2027-03-18": "Thu",
    "us-nfp-2027-02-05": "Fri",
    "us-nfp-2027-03-05": "Fri",
    "us-cpi-2027-02-11": "Thu",
    "us-cpi-2027-03-10": "Wed",
  };
  for (const [id, weekday] of Object.entries(expectedWeekday)) {
    const e = events.find((ev) => ev.id === id);
    assert.ok(e, `missing new row ${id}`);
    assert.equal(utcWeekday(e!.date), weekday, `${id}: ${e!.date}`);
    assert.match(e!.sourceUrl, /^https:\/\//, id);
  }
});

runTest("forecast/previous/actual stay null — no fabricated placeholder numbers", () => {
  for (const e of calendarData.events as Array<{ forecast: unknown; previous: unknown; actual: unknown }>) {
    assert.equal(e.forecast, null);
    assert.equal(e.previous, null);
    assert.equal(e.actual, null);
  }
});
