import { NextResponse, type NextRequest } from "next/server";
import { getRouteSupabaseClients, type RouteSupabaseClients } from "@/lib/supabase-server";
import { rateLimitOrPass } from "@/lib/ratelimit";
import { withTimeoutOrFallback } from "@/lib/with-timeout";
import type { CommodityImpact, Direction } from "@blue-beacon-research/shared";

export const dynamic = "force-dynamic";
export const revalidate = 0;

// BBR working value. No published source.
const WINDOW_DAYS = 7;
const CANDIDATE_LIMIT = 100;
// Panel shows at most 2 results — a direct-asset match, closest in time
// first, not "the" explanation for the move.
const RESULT_LIMIT = 2;

// Measured 2026-11-24: the event_date of BBR's first-ever stored signal.
// Used only when the live earliest-signal query times out or finds nothing.
const FIRST_SIGNAL_RECORD_ISO = "2026-08-10T10:20:50Z";
// BBR working value. No published source.
const EARLIEST_SIGNAL_QUERY_TIMEOUT_MS = 2000;

type BackfillResult = {
  id: string;
  title: string;
  eventDate: string;
  hoursBefore: number;
  severity: number;
  backfilled: true;
};

// Phase 2 (added 2026-09-28) — only called when the DB-first query below
// finds nothing. Queries GDELT's own historical archive for this asset/window and
// classifies the top candidates through apps/backend, writing through the
// normal raw_events -> materiality gate -> signals path so a future click on
// the same point hits the DB-first path instead. See
// apps/backend/src/services/chart-attribution-backfill.service.ts.
async function fetchBackfillResults(
  asset: string,
  timestampIso: string,
  accessToken: string,
): Promise<BackfillResult[]> {
  const apiBase = process.env.API_URL?.replace(/\/$/, "");
  if (!apiBase) return [];

  try {
    const params = new URLSearchParams({ asset, timestamp: timestampIso });
    const res = await fetch(`${apiBase}/v1/signals/attribution-backfill?${params.toString()}`, {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
    });
    if (!res.ok) return [];
    const json = await res.json().catch(() => null);
    return Array.isArray(json?.results) ? (json.results as BackfillResult[]) : [];
  } catch (err) {
    console.warn("[signals/attribution] backfill upstream fetch failed:", err);
    return [];
  }
}

type SignalRow = {
  id: string;
  title: string;
  severity: number;
  event_date: string | null;
  created_at: string;
  commodity_impacts: CommodityImpact[] | null;
  currency_pair_impacts: CommodityImpact[] | null;
};

function findImpact(row: SignalRow, asset: string): CommodityImpact | null {
  const commodityMatch = (row.commodity_impacts ?? []).find((i) => i.asset === asset);
  if (commodityMatch) return commodityMatch;
  return (row.currency_pair_impacts ?? []).find((i) => i.asset === asset) ?? null;
}

// Two results are near-duplicates when their titles are equal after
// lower-casing, removing punctuation and comparing the first 50 characters.
function titleDedupeKey(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, "")
    .slice(0, 50);
}

function dedupeByTitle<T extends { title: string }>(items: T[]): T[] {
  const seen = new Set<string>();
  const result: T[] = [];
  for (const item of items) {
    const key = titleDedupeKey(item.title);
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(item);
  }
  return result;
}

// Earliest signal BBR has ever stored, read fresh each call (a backfill or
// retention job can move it). Falls back to the measured constant above if
// the query is slow or empty.
async function fetchEarliestSignalIso(
  supabase: RouteSupabaseClients["supabase"],
): Promise<string> {
  const { data } = await supabase
    .from("signals")
    .select("event_date, created_at")
    .order("event_date", { ascending: true })
    .limit(1);
  const row = Array.isArray(data) ? (data[0] as Partial<SignalRow> | undefined) : undefined;
  return row?.event_date ?? row?.created_at ?? FIRST_SIGNAL_RECORD_ISO;
}

type AttributionRouteDeps = {
  getRouteSupabaseClients: () => Promise<RouteSupabaseClients | null>;
  // Test-only override so a hung earliest-signal query doesn't make a test
  // wait out the real 2s timeout. Real traffic never passes this.
  earliestSignalTimeoutMs?: number;
};

const defaultDeps: AttributionRouteDeps = { getRouteSupabaseClients };

export async function handleAttribution(req: NextRequest, deps: AttributionRouteDeps = defaultDeps) {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
      req.headers.get("x-real-ip") ??
      "unknown";
    try {
      const rl = await rateLimitOrPass(`signals-attribution:${ip}`);
      if (!rl.success) {
        return NextResponse.json({ results: [] }, { status: 200 });
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.warn("[signals/attribution] rate limit check failed, continuing:", message);
    }

    const url = new URL(req.url);
    const asset = url.searchParams.get("asset")?.trim();
    const timestampRaw = url.searchParams.get("timestamp")?.trim();
    const direction = url.searchParams.get("direction")?.trim() as Direction | null;

    if (!asset || !/^[A-Z0-9]+$/.test(asset)) {
      return NextResponse.json({ error: "asset is required" }, { status: 400 });
    }
    const timestampMs = timestampRaw ? new Date(timestampRaw).getTime() : NaN;
    if (!Number.isFinite(timestampMs)) {
      return NextResponse.json({ error: "timestamp is required" }, { status: 400 });
    }
    if (direction !== "up" && direction !== "down" && direction !== "volatile") {
      return NextResponse.json({ error: "direction must be up, down, or volatile" }, { status: 400 });
    }

    const clients = await deps.getRouteSupabaseClients();
    if (!clients) return NextResponse.json({ results: [] });
    const { supabase, user } = clients;
    if (!user && process.env.NODE_ENV === "production") {
      return NextResponse.json({ results: [] });
    }

    const windowStartIso = new Date(timestampMs - WINDOW_DAYS * 24 * 60 * 60 * 1000).toISOString();
    const timestampIso = new Date(timestampMs).toISOString();

    const earliestSignalIso = await withTimeoutOrFallback(
      fetchEarliestSignalIso(supabase),
      deps.earliestSignalTimeoutMs ?? EARLIEST_SIGNAL_QUERY_TIMEOUT_MS,
      FIRST_SIGNAL_RECORD_ISO,
    );
    if (timestampMs < new Date(earliestSignalIso).getTime()) {
      return NextResponse.json({ results: [], noRecordBefore: earliestSignalIso });
    }

    // Direct asset match only — a signal must carry this asset in its
    // commodity_impacts or currency_pair_impacts to qualify. No same-region
    // or categorized-signal widening on this route.
    const { data, error } = await supabase
      .from("signals")
      .select("id, title, severity, event_date, created_at, commodity_impacts, currency_pair_impacts")
      .lte("event_date", timestampIso)
      .gte("event_date", windowStartIso)
      .or(
        `commodity_impacts.cs.[{"asset":"${asset}"}],currency_pair_impacts.cs.[{"asset":"${asset}"}]`,
      )
      .order("event_date", { ascending: false })
      .limit(CANDIDATE_LIMIT);

    if (error) {
      console.error("[signals/attribution] DB error:", error.message);
      return NextResponse.json({ results: [] });
    }

    const rows = (data ?? []) as SignalRow[];

    // Closest in time first; a tie (same hoursBefore) breaks to higher
    // severity first. No score, no direction/recency/severity weighting.
    const candidates = rows
      .map((row) => {
        const eventDateIso = row.event_date ?? row.created_at;
        const eventMs = new Date(eventDateIso).getTime();
        const hoursBefore = (timestampMs - eventMs) / 3_600_000;
        if (hoursBefore < 0 || hoursBefore > WINDOW_DAYS * 24) return null;
        if (!findImpact(row, asset)) return null;

        return {
          id: row.id,
          title: row.title,
          eventDate: eventDateIso,
          hoursBefore: Math.round(hoursBefore),
          severity: row.severity,
        };
      })
      .filter((r): r is NonNullable<typeof r> => r !== null)
      .sort((a, b) => a.hoursBefore - b.hoursBefore || b.severity - a.severity);

    const scored = dedupeByTitle(candidates).slice(0, RESULT_LIMIT);

    if (scored.length > 0) {
      return NextResponse.json({ results: scored });
    }

    // Phase 2 fallback — only on a genuine zero-result DB-first miss, and only
    // for a signed-in user (the backend endpoint requires auth same as any
    // other /v1/signals route). Tightly rate-limited per user since this path
    // calls a paid-adjacent classifier, unlike the plain DB read above.
    if (user) {
      try {
        const rl = await rateLimitOrPass(`signals-attribution-backfill:${user.id}`, 5, 3600);
        if (rl.success) {
          const { data: sessionData } = await clients.supabaseAuth.auth.getSession();
          const accessToken = sessionData.session?.access_token;
          if (accessToken) {
            const backfilled = await fetchBackfillResults(asset, timestampIso, accessToken);
            if (backfilled.length > 0) {
              return NextResponse.json({ results: backfilled });
            }
          }
        }
      } catch (err) {
        console.warn("[signals/attribution] backfill fallback failed, continuing:", err);
      }
    }

    return NextResponse.json({ results: scored });
  } catch (err) {
    const stack = err instanceof Error ? (err.stack ?? err.message) : String(err);
    console.error("[signals/attribution] unexpected handler error:", stack);
    return NextResponse.json({ results: [] });
  }
}

export async function GET(req: NextRequest) {
  return handleAttribution(req);
}
