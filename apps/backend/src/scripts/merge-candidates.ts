/**
 * Read-only measurement: for signals created close together whose titles
 * clearly describe the same story, which of signal-merge.ts's current rules
 * would have kept them separate.
 *
 * A pair is two different signals, both created_at within 24h of each
 * other, whose titles share enough words: word-level Jaccard on lower-cased
 * words longer than 3 letters — the same title-overlap measure
 * `lib/story-threads.ts` already uses for "do these titles describe the
 * same story" (`titleWordSet`/`jaccard`, 2026-10-17; reused for a title-
 * overlap study referenced 2026-11-24) — reported for every pair scoring at
 * or above 0.25.
 *
 * For each such pair, scores the real findMergeCandidate() checks in the
 * order they actually run in signal-merge.ts (region is checked before the
 * DB query even runs; the window + CANDIDATE_LIMIT=25 are both properties of
 * that one query; country and summary-Jaccard are then checked per
 * candidate in the loop) rather than the order the task text happens to
 * list them in: region, window, candidate cap, country, summary. Summary
 * Jaccard uses the exported tokenize()/jaccardSimilarity() from
 * signal-merge.ts, unchanged.
 *
 * The later-created signal of each pair is treated as the incoming article
 * (matching the convention `apps/backend/scripts/measure-duplicate-titles.ts`
 * already uses for the same reason: the real merge check runs when a new
 * article is classified against already-stored signals).
 *
 * Never inserts, updates, or deletes. Writes apps/backend/.tmp/
 * merge-candidates.md (counts per blocking rule) and
 * apps/backend/.tmp/merge-candidates.csv (every pair).
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

import { getSupabaseAdmin } from "../clients/supabase.js";
import { jaccard as titleJaccardOf, titleWordSet } from "../lib/story-threads.js";
import {
  CANDIDATE_LIMIT,
  MATCH_WINDOW_HOURS,
  SIMILARITY_THRESHOLD,
  countriesConflict,
  jaccardSimilarity,
  regionBlocksMerge,
  tokenize,
} from "../workers/signal-merge.js";

export const TITLE_JACCARD_REPORT_THRESHOLD = 0.25;
const CREATED_AT_PAIR_WINDOW_MS = 24 * 3_600_000;
const WINDOW_MS = MATCH_WINDOW_HOURS * 3_600_000;
const PAGE_SIZE = 1000;
const OUT_DIR = new URL("../../.tmp/", import.meta.url);
const OUT_MD_PATH = new URL("./merge-candidates.md", OUT_DIR);
const OUT_CSV_PATH = new URL("./merge-candidates.csv", OUT_DIR);

export const BLOCKING_RULES = [
  "region",
  "window",
  "candidate cap",
  "country",
  "summary",
  "none",
] as const;

export type BlockingRule = (typeof BLOCKING_RULES)[number];

export type MergeCandidateRow = {
  id: string;
  title: string | null;
  summary: string | null;
  region: string | null;
  country: string | null;
  event_date: string;
  created_at: string;
  is_active: boolean | null;
};

export type MergeCandidatePair = {
  idA: string;
  idB: string;
  titleA: string;
  titleB: string;
  eventDateGapHours: number;
  titleJaccard: number;
  summaryJaccard: number;
  regionA: string;
  regionB: string;
  countryA: string;
  countryB: string;
  blockingRule: BlockingRule;
};

/**
 * Same effective query `findMergeCandidate()` runs for `incoming`: active
 * signals in the same region, within +/- MATCH_WINDOW_HOURS of its
 * event_date, ordered by event_date desc, capped at CANDIDATE_LIMIT.
 */
function topCandidateIds(incoming: MergeCandidateRow, pool: MergeCandidateRow[]): Set<string> {
  const region = (incoming.region || "").trim();
  const t = Date.parse(incoming.event_date);
  const lo = t - WINDOW_MS;
  const hi = t + WINDOW_MS;
  const inWindow = pool.filter((row) => {
    if (row.id === incoming.id || row.is_active !== true) return false;
    if ((row.region ?? "").trim() !== region) return false;
    const eventMs = Date.parse(row.event_date);
    return Number.isFinite(eventMs) && eventMs >= lo && eventMs <= hi;
  });
  inWindow.sort((a, b) => {
    const delta = Date.parse(b.event_date) - Date.parse(a.event_date);
    if (delta !== 0) return delta;
    return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
  });
  return new Set(inWindow.slice(0, CANDIDATE_LIMIT).map((row) => row.id));
}

/**
 * Scores one pair against the real merge rules, in the order
 * findMergeCandidate() actually applies them (see file header for why this
 * differs from the order the task text lists the rule names in).
 */
export function scoreMergeCandidatePair(
  earlier: MergeCandidateRow,
  later: MergeCandidateRow,
  pool: MergeCandidateRow[],
): MergeCandidatePair {
  const regionA = (earlier.region ?? "").trim();
  const regionB = (later.region ?? "").trim();
  const eventDateGapHours =
    Math.abs(Date.parse(later.event_date) - Date.parse(earlier.event_date)) / 3_600_000;
  const summaryJaccard = jaccardSimilarity(tokenize(earlier.summary), tokenize(later.summary));
  const titleJaccard = titleJaccardOf(titleWordSet(earlier.title ?? ""), titleWordSet(later.title ?? ""));

  const base = {
    idA: earlier.id,
    idB: later.id,
    titleA: earlier.title ?? "",
    titleB: later.title ?? "",
    eventDateGapHours,
    titleJaccard,
    summaryJaccard,
    regionA,
    regionB,
    countryA: earlier.country ?? "",
    countryB: later.country ?? "",
  };

  if (regionBlocksMerge(later.region) || regionBlocksMerge(earlier.region) || regionA !== regionB) {
    return { ...base, blockingRule: "region" };
  }
  if (!Number.isFinite(eventDateGapHours) || eventDateGapHours > MATCH_WINDOW_HOURS) {
    return { ...base, blockingRule: "window" };
  }
  if (!topCandidateIds(later, pool).has(earlier.id)) {
    return { ...base, blockingRule: "candidate cap" };
  }
  if (countriesConflict(later.country, earlier.country)) {
    return { ...base, blockingRule: "country" };
  }
  if (summaryJaccard < SIMILARITY_THRESHOLD) {
    return { ...base, blockingRule: "summary" };
  }
  return { ...base, blockingRule: "none" };
}

/** Every pair of distinct rows created within 24h of each other, titleJaccard >= threshold. */
export function findTitleOverlapPairs(
  rows: MergeCandidateRow[],
  pool: MergeCandidateRow[],
): MergeCandidatePair[] {
  const sorted = [...rows].sort(
    (a, b) => Date.parse(a.created_at) - Date.parse(b.created_at) || (a.id < b.id ? -1 : 1),
  );
  const pairs: MergeCandidatePair[] = [];
  for (let i = 0; i < sorted.length; i++) {
    for (let j = i + 1; j < sorted.length; j++) {
      const gapMs = Date.parse(sorted[j].created_at) - Date.parse(sorted[i].created_at);
      if (gapMs > CREATED_AT_PAIR_WINDOW_MS) break;
      const tj = titleJaccardOf(titleWordSet(sorted[i].title ?? ""), titleWordSet(sorted[j].title ?? ""));
      if (tj < TITLE_JACCARD_REPORT_THRESHOLD) continue;
      pairs.push(scoreMergeCandidatePair(sorted[i], sorted[j], pool));
    }
  }
  return pairs;
}

function parseSinceArg(argv: string[]): string {
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--since" && argv[i + 1]) return argv[i + 1];
    if (argv[i].startsWith("--since=")) return argv[i].slice("--since=".length);
  }
  throw new Error("merge-candidates: --since <YYYY-MM-DD> is required");
}

async function loadPool(sinceIso: string): Promise<MergeCandidateRow[]> {
  const supabase = getSupabaseAdmin();
  const rows: MergeCandidateRow[] = [];
  let from = 0;
  for (;;) {
    const { data, error } = await supabase
      .from("signals")
      .select("id,title,summary,region,country,event_date,created_at,is_active")
      .gte("created_at", sinceIso)
      .order("id", { ascending: true })
      .range(from, from + PAGE_SIZE - 1);
    if (error) throw new Error(error.message);
    const page = (data ?? []) as MergeCandidateRow[];
    rows.push(...page);
    if (page.length < PAGE_SIZE) break;
    from += PAGE_SIZE;
  }
  return rows;
}

function renderMd(sinceIso: string, pairs: MergeCandidatePair[], totalSignals: number): string {
  const counts = new Map<BlockingRule, number>(BLOCKING_RULES.map((r) => [r, 0]));
  for (const pair of pairs) counts.set(pair.blockingRule, (counts.get(pair.blockingRule) ?? 0) + 1);
  const lines = [
    "# Merge candidates — title-overlap pairs vs. the current merge rules",
    "",
    `Generated: ${new Date().toISOString()}`,
    `created_at >= ${sinceIso}`,
    `MATCH_WINDOW_HOURS=${MATCH_WINDOW_HOURS} SIMILARITY_THRESHOLD=${SIMILARITY_THRESHOLD} CANDIDATE_LIMIT=${CANDIDATE_LIMIT} TITLE_JACCARD_REPORT_THRESHOLD=${TITLE_JACCARD_REPORT_THRESHOLD}`,
    "",
    `- signals in window: ${totalSignals}`,
    `- pairs created within 24h with title Jaccard >= ${TITLE_JACCARD_REPORT_THRESHOLD}: ${pairs.length}`,
    "",
    "## Counts by blocking rule",
    "",
    "Evaluated in the order findMergeCandidate() actually applies them — region is checked before any query runs; window and the 25-candidate cap are both properties of that one query; country and summary Jaccard are then checked per candidate in the loop. This differs from the plain enumeration order in the task text, which is not an evaluation order.",
    "",
  ];
  for (const rule of BLOCKING_RULES) {
    const count = counts.get(rule) ?? 0;
    const share = pairs.length === 0 ? 0 : (count / pairs.length) * 100;
    const label = rule === "none" ? "none (would match today)" : rule;
    lines.push(`- ${label}: ${count} (${share.toFixed(1)}%)`);
  }
  lines.push("");
  return lines.join("\n");
}

function renderCsv(pairs: MergeCandidatePair[]): string {
  const header = [
    "idA",
    "idB",
    "titleA",
    "titleB",
    "eventDateGapHours",
    "titleJaccard",
    "summaryJaccard",
    "regionA",
    "regionB",
    "countryA",
    "countryB",
    "blockingRule",
  ];
  const escape = (v: string) => `"${v.replace(/"/g, '""')}"`;
  const rows = pairs.map((p) =>
    [
      p.idA,
      p.idB,
      escape(p.titleA),
      escape(p.titleB),
      p.eventDateGapHours.toFixed(2),
      p.titleJaccard.toFixed(3),
      p.summaryJaccard.toFixed(3),
      escape(p.regionA),
      escape(p.regionB),
      escape(p.countryA),
      escape(p.countryB),
      p.blockingRule,
    ].join(","),
  );
  return [header.join(","), ...rows].join("\n") + "\n";
}

export async function runMergeCandidatesReport(sinceIso: string): Promise<{ md: string; csv: string; pairCount: number }> {
  const poolSince = new Date(Date.parse(`${sinceIso}T00:00:00Z`) - WINDOW_MS).toISOString();
  const pool = await loadPool(poolSince);
  const inWindow = pool.filter((row) => Date.parse(row.created_at) >= Date.parse(`${sinceIso}T00:00:00Z`));

  const pairs = findTitleOverlapPairs(inWindow, pool);
  const md = renderMd(sinceIso, pairs, inWindow.length);
  const csv = renderCsv(pairs);

  mkdirSync(OUT_DIR, { recursive: true });
  writeFileSync(OUT_MD_PATH, md, "utf8");
  writeFileSync(OUT_CSV_PATH, csv, "utf8");

  return { md, csv, pairCount: pairs.length };
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  try {
    const since = parseSinceArg(process.argv.slice(2));
    runMergeCandidatesReport(since)
      .then(({ md, pairCount }) => {
        console.log(md);
        console.log(`[merge-candidates] wrote ${pairCount} pairs to apps/backend/.tmp/merge-candidates.csv`);
      })
      .catch((err) => {
        console.error(err instanceof Error ? err.message : err);
        process.exit(1);
      });
  } catch (err) {
    console.error(err instanceof Error ? err.message : err);
    process.exit(1);
  }
}
