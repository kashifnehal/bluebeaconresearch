import assert from "node:assert/strict";
import {
  findTitleOverlapPairs,
  scoreMergeCandidatePair,
  type MergeCandidateRow,
} from "./merge-candidates.js";

let failed = false;
function runTest(name: string, fn: () => void) {
  try {
    fn();
    console.log(`✔ ${name}`);
  } catch (err) {
    failed = true;
    console.error(`✖ ${name}`);
    console.error(err);
  }
}

function row(overrides: Partial<MergeCandidateRow> & { id: string }): MergeCandidateRow {
  return {
    title: "Trump delays Russia sanctions announcement",
    summary: "The administration delayed new sanctions on Russia pending talks.",
    region: "eastern-europe",
    country: "Russia",
    event_date: "2026-09-20T12:00:00.000Z",
    created_at: "2026-09-20T12:05:00.000Z",
    is_active: true,
    ...overrides,
  };
}

runTest("same region, same window, similar summary -> blockingRule 'none' (would match today)", () => {
  const a = row({ id: "a" });
  const b = row({ id: "b", created_at: "2026-09-20T13:00:00.000Z", event_date: "2026-09-20T13:00:00.000Z" });
  const result = scoreMergeCandidatePair(a, b, [a, b]);
  assert.equal(result.blockingRule, "none");
  assert.ok(result.titleJaccard >= 0.25);
});

runTest("region 'Global' blocks the merge, reported as 'region'", () => {
  const a = row({ id: "a", region: "Global" });
  const b = row({ id: "b", region: "Global", created_at: "2026-09-20T13:00:00.000Z" });
  const result = scoreMergeCandidatePair(a, b, [a, b]);
  assert.equal(result.blockingRule, "region");
});

runTest("different region strings block the merge, reported as 'region'", () => {
  const a = row({ id: "a", region: "eastern-europe" });
  const b = row({ id: "b", region: "Eastern Europe", created_at: "2026-09-20T13:00:00.000Z" });
  const result = scoreMergeCandidatePair(a, b, [a, b]);
  assert.equal(result.blockingRule, "region");
});

runTest("event_date more than MATCH_WINDOW_HOURS apart blocks the merge, reported as 'window'", () => {
  const a = row({ id: "a", event_date: "2026-09-20T00:00:00.000Z" });
  const b = row({
    id: "b",
    event_date: "2026-09-20T12:00:00.000Z",
    created_at: "2026-09-20T12:05:00.000Z",
  });
  const result = scoreMergeCandidatePair(a, b, [a, b]);
  assert.equal(result.blockingRule, "window");
  assert.ok(result.eventDateGapHours > 8);
});

runTest("conflicting named countries block the merge, reported as 'country'", () => {
  const a = row({ id: "a", country: "Russia" });
  const b = row({ id: "b", country: "Ukraine", created_at: "2026-09-20T13:00:00.000Z" });
  const result = scoreMergeCandidatePair(a, b, [a, b]);
  assert.equal(result.blockingRule, "country");
});

runTest("summary Jaccard under SIMILARITY_THRESHOLD blocks the merge, reported as 'summary'", () => {
  const a = row({ id: "a", summary: "Completely unrelated boilerplate text about something else entirely." });
  const b = row({
    id: "b",
    summary: "A totally different sentence sharing almost no words at all with the other one.",
    created_at: "2026-09-20T13:00:00.000Z",
  });
  const result = scoreMergeCandidatePair(a, b, [a, b]);
  assert.equal(result.blockingRule, "summary");
});

runTest("a 26th-ranked same-region candidate is excluded by the cap, reported as 'candidate cap'", () => {
  const later = row({ id: "later", event_date: "2026-09-20T12:00:00.000Z", created_at: "2026-09-20T13:00:00.000Z" });
  const earlier = row({ id: "earlier", event_date: "2026-09-20T11:00:00.000Z" });
  // 25 other active same-region candidates, all newer than `earlier` within the
  // window, so `earlier` ranks 26th by event_date desc and falls outside
  // CANDIDATE_LIMIT=25 of `later`'s own candidate query.
  const filler = Array.from({ length: 25 }, (_, i) =>
    row({
      id: `filler-${i}`,
      event_date: new Date(Date.parse("2026-09-20T11:30:00.000Z") + i * 1000).toISOString(),
    }),
  );
  const pool = [later, earlier, ...filler];
  const result = scoreMergeCandidatePair(earlier, later, pool);
  assert.equal(result.blockingRule, "candidate cap");
});

runTest("findTitleOverlapPairs only pairs rows created within 24h with title Jaccard >= 0.25", () => {
  const a = row({ id: "a", created_at: "2026-09-20T00:00:00.000Z" });
  const b = row({ id: "b", created_at: "2026-09-20T23:00:00.000Z" }); // 23h later, same title -> pairs
  const c = row({
    id: "c",
    title: "A totally unrelated headline about nothing shared here",
    created_at: "2026-09-20T01:00:00.000Z",
  }); // close in time, no shared title words -> no pair
  const d = row({ id: "d", created_at: "2026-09-22T00:00:00.000Z" }); // 2 days later -> too far apart
  const rows = [a, b, c, d];
  const pairs = findTitleOverlapPairs(rows, rows);
  const ids = pairs.map((p) => `${p.idA}-${p.idB}`);
  assert.deepEqual(ids, ["a-b"]);
});

runTest("findTitleOverlapPairs reports every qualifying pair, not just the best match", () => {
  const a = row({ id: "a", created_at: "2026-09-20T00:00:00.000Z" });
  const b = row({ id: "b", created_at: "2026-09-20T01:00:00.000Z" });
  const c = row({ id: "c", created_at: "2026-09-20T02:00:00.000Z" });
  const rows = [a, b, c];
  const pairs = findTitleOverlapPairs(rows, rows);
  const ids = pairs.map((p) => `${p.idA}-${p.idB}`).sort();
  assert.deepEqual(ids, ["a-b", "a-c", "b-c"]);
});

if (failed) process.exit(1);
