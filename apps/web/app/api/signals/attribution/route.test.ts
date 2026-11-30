import assert from "node:assert/strict";
import { NextRequest } from "next/server";

import { handleAttribution } from "./route";
import type { RouteSupabaseClients } from "@/lib/supabase-server";

function runTest(name: string, fn: () => Promise<void> | void) {
  return Promise.resolve()
    .then(fn)
    .then(() => console.log(`✔ ${name}`))
    .catch((err) => {
      console.error(`✖ ${name}`);
      console.error(err);
      process.exitCode = 1;
    });
}

process.env.RATE_LIMIT_SAFE_MODE = "true";

type FakeSignalRow = {
  id: string;
  title: string;
  severity: number;
  event_date: string | null;
  created_at: string;
  commodity_impacts: { asset: string; direction: string; confidence: number }[];
  currency_pair_impacts: { asset: string; direction: string; confidence: number }[];
};

function req(asset: string, timestamp: string, direction = "up") {
  const params = new URLSearchParams({ asset, timestamp, direction });
  return new NextRequest(`https://app.example.com/api/signals/attribution?${params}`);
}

// Builds a fake Supabase client. The route makes exactly two kinds of
// `.from("signals")` calls: the earliest-signal lookup (`.order("event_date",
// { ascending: true }).limit(1)`) and the candidate query (`ascending: false`).
// Distinguishing by the `ascending` flag lets one fake client serve both.
function makeFakeSupabase(options: {
  candidateRows?: FakeSignalRow[];
  earliestRow?: { event_date?: string | null; created_at?: string } | null;
  hangEarliest?: boolean;
}) {
  function builder() {
    let ascending: boolean | undefined;
    const b: Record<string, unknown> = {};
    const self = () => b;
    b.select = self;
    b.lte = self;
    b.gte = self;
    b.or = self;
    b.order = (_col: string, opts?: { ascending?: boolean }) => {
      ascending = opts?.ascending;
      return b;
    };
    b.limit = self;
    b.then = (onFulfilled: (v: unknown) => unknown, onRejected?: (e: unknown) => unknown) => {
      if (ascending === true) {
        if (options.hangEarliest) return new Promise(() => {});
        const row = options.earliestRow;
        const data = row === undefined ? [] : row === null ? [] : [row];
        return Promise.resolve({ data, error: null }).then(onFulfilled, onRejected);
      }
      return Promise.resolve({ data: options.candidateRows ?? [], error: null }).then(onFulfilled, onRejected);
    };
    return b;
  }
  return { from: () => builder() };
}

function makeFakeDeps(options: Parameters<typeof makeFakeSupabase>[0] & { earliestSignalTimeoutMs?: number }) {
  const supabase = makeFakeSupabase(options);
  return {
    getRouteSupabaseClients: async () =>
      ({
        supabase,
        supabaseAuth: { auth: { getSession: async () => ({ data: { session: null } }) } },
        user: null,
      }) as unknown as RouteSupabaseClients,
    earliestSignalTimeoutMs: options.earliestSignalTimeoutMs,
  };
}

function impact(asset: string, direction = "up") {
  return { asset, direction, confidence: 0.6 };
}

const CLICK_TS = "2026-11-20T00:00:00.000Z";

function row(overrides: Partial<FakeSignalRow>): FakeSignalRow {
  return {
    id: "sig-1",
    title: "Default title",
    severity: 5,
    event_date: "2026-11-18T00:00:00.000Z",
    created_at: "2026-11-18T00:00:00.000Z",
    commodity_impacts: [],
    currency_pair_impacts: [],
    ...overrides,
  };
}

async function main() {
  await runTest("returns at most 2 results even with more qualifying candidates", async () => {
    const candidateRows = [
      row({ id: "a", title: "A", event_date: "2026-11-19T00:00:00.000Z", commodity_impacts: [impact("GOLD")] }),
      row({ id: "b", title: "B", event_date: "2026-11-18T00:00:00.000Z", commodity_impacts: [impact("GOLD")] }),
      row({ id: "c", title: "C", event_date: "2026-11-17T00:00:00.000Z", commodity_impacts: [impact("GOLD")] }),
    ];
    const res = await handleAttribution(
      req("GOLD", CLICK_TS),
      makeFakeDeps({ candidateRows, earliestRow: { event_date: "2026-08-10T10:20:50Z" } }),
    );
    const json = await res.json();
    assert.equal(json.results.length, 2);
    assert.deepEqual(json.results.map((r: { id: string }) => r.id), ["a", "b"]);
  });

  await runTest("a signal without the clicked asset is excluded even if it's otherwise in the window", async () => {
    const candidateRows = [
      row({ id: "lithium", title: "Lithium forecast", commodity_impacts: [impact("LITHIUM")] }),
      row({ id: "gold-hit", title: "Gold-relevant event", commodity_impacts: [impact("GOLD")] }),
    ];
    const res = await handleAttribution(
      req("GOLD", CLICK_TS),
      makeFakeDeps({ candidateRows, earliestRow: { event_date: "2026-08-10T10:20:50Z" } }),
    );
    const json = await res.json();
    assert.deepEqual(json.results.map((r: { id: string }) => r.id), ["gold-hit"]);
  });

  await runTest("near-identical titles collapse to one, keeping the one closer in time", async () => {
    const candidateRows = [
      row({
        id: "closer",
        title: "Central bank raises rates sharply amid inflation fears!",
        event_date: "2026-11-19T12:00:00.000Z",
        commodity_impacts: [impact("GOLD")],
      }),
      row({
        id: "farther",
        title: "central bank raises rates sharply amid inflation fears",
        event_date: "2026-11-18T00:00:00.000Z",
        commodity_impacts: [impact("GOLD")],
      }),
    ];
    const res = await handleAttribution(
      req("GOLD", CLICK_TS),
      makeFakeDeps({ candidateRows, earliestRow: { event_date: "2026-08-10T10:20:50Z" } }),
    );
    const json = await res.json();
    assert.equal(json.results.length, 1);
    assert.equal(json.results[0].id, "closer");
  });

  await runTest("a timestamp before the earliest signal returns noRecordBefore and never calls the backfill fetch", async () => {
    const originalFetch = globalThis.fetch;
    let fetchCalled = false;
    globalThis.fetch = (async () => {
      fetchCalled = true;
      return new Response(JSON.stringify({ results: [] }), { status: 200 });
    }) as typeof fetch;
    try {
      const res = await handleAttribution(
        req("GOLD", "2026-07-01T00:00:00.000Z"),
        makeFakeDeps({ candidateRows: [], earliestRow: { event_date: "2026-08-10T10:20:50Z" } }),
      );
      const json = await res.json();
      assert.deepEqual(json.results, []);
      assert.equal(json.noRecordBefore, "2026-08-10T10:20:50Z");
      assert.equal(fetchCalled, false);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  await runTest("the earliest-signal query timing out falls back to the measured constant", async () => {
    const res = await handleAttribution(
      req("GOLD", "2026-07-01T00:00:00.000Z"),
      makeFakeDeps({ candidateRows: [], hangEarliest: true, earliestSignalTimeoutMs: 20 }),
    );
    const json = await res.json();
    assert.equal(json.noRecordBefore, "2026-08-10T10:20:50Z");
  });
}

void main();
