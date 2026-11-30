import { Skeleton } from "@/components/ui/skeleton";
import { SlowDataNotice } from "@/components/SlowDataNotice";
import { formatPublishDate } from "@/lib/event-sources";

export type AttributionResult = {
  id: string;
  title: string;
  eventDate: string;
  hoursBefore: number;
  severity: number;
  // Present + true only on a Phase 2 GDELT-backfill result (see
  // app/api/signals/attribution/route.ts) — absent on a normal DB-first hit.
  backfilled?: boolean;
};

function formatTimeBefore(hoursBefore: number): string {
  if (hoursBefore < 24) {
    return `${hoursBefore} hour${hoursBefore === 1 ? "" : "s"} before this move`;
  }
  const days = Math.round(hoursBefore / 24);
  return `${days} day${days === 1 ? "" : "s"} before this move`;
}

type ChartAttributionPanelProps = {
  loading: boolean;
  error: boolean;
  results: AttributionResult[] | null;
  noRecordBefore: string | null;
  onClose: () => void;
  onRetry: () => void;
};

export function ChartAttributionPanel({
  loading,
  error,
  results,
  noRecordBefore,
  onClose,
  onRetry,
}: ChartAttributionPanelProps) {
  return (
    <div className="mt-4 pt-4 border-t border-outline-variant/20">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-label text-[11px] font-bold tracking-widest text-on-surface uppercase">
          BBR signals near this date
        </h3>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="text-on-surface-variant hover:text-on-surface min-w-[44px] min-h-[44px] md:min-w-0 md:min-h-0 flex items-center justify-center"
        >
          <span className="material-symbols-outlined text-base">close</span>
        </button>
      </div>
      {loading ? (
        <div className="space-y-2">
          <Skeleton className="h-14 w-full rounded-lg" />
        </div>
      ) : error ? (
        <SlowDataNotice onRetry={onRetry} />
      ) : noRecordBefore ? (
        <p className="text-[12px] md:text-[11px] font-mono text-on-surface-variant/60 uppercase tracking-widest">
          BBR has no signal record before {formatPublishDate(noRecordBefore)}.
        </p>
      ) : results && results.length > 0 ? (
        <div className="space-y-2">
          <p className="text-[12px] md:text-[11px] font-mono text-on-surface-variant/80 uppercase tracking-widest">
            BBR signals reported for this asset in the 7 days before this date, closest first. Not a
            claim that any of them moved the price.
          </p>
          {results.slice(0, 2).map((r) => (
            <a
              key={r.id}
              href={`/events/${r.id}`}
              target="_blank"
              rel="noopener noreferrer"
              data-testid={r.backfilled ? "chart-attribution-backfilled" : "chart-attribution-result"}
              className="block p-3 rounded-lg bg-black/20 border border-outline-variant/20 hover:border-primary/40 transition-colors"
            >
              <span className="block text-sm font-bold text-on-surface leading-snug">{r.title}</span>
              <span className="block text-[12px] md:text-[11px] font-mono text-on-surface-variant uppercase tracking-widest mt-1">
                {formatTimeBefore(r.hoursBefore)} · Severity {r.severity}
              </span>
            </a>
          ))}
          <p className="text-[12px] md:text-[11px] font-mono text-on-surface-variant/70 uppercase tracking-widest pt-1">
            Time-window observation only — not a claim that this event caused the move.
          </p>
        </div>
      ) : (
        <p className="text-[12px] md:text-[11px] font-mono text-on-surface-variant/60 uppercase tracking-widest">
          No clearly related event found in BBR&apos;s tracked history for this window.
        </p>
      )}
    </div>
  );
}
