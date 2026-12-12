import { PublicHeader } from "@/components/layout/PublicHeader";
import { LegalDisclaimerFooter } from "@/components/layout/LegalDisclaimerFooter";
import { getSystemChecks, type CheckStatus } from "@/lib/status-checks";
import { formatOperationalSummary, publicStatusName } from "@/lib/status-summary";

export const metadata = {
  title: "System Status | Blue Beacon Research",
  description: "Operational status for Blue Beacon Research.",
};

// Real checks run per request (not a cached/prerendered page) — see lib/status-checks.ts.
export const dynamic = "force-dynamic";

function statusColor(status: CheckStatus) {
  if (status === "Operational") return "var(--accent)";
  if (status === "Degraded") return "#f5a623";
  return "#8a8a8a";
}

// Extracted so the row markup (incl. the public-facing "Analysis" label on
// the Classifier check) is testable without mocking the Supabase/Redis reads
// getSystemChecks() runs — the parent async Server Component is not.
export function StatusSystemList({ systems }: { systems: { name: string; status: CheckStatus }[] }) {
  return (
    <div className="divide-y divide-[#2a2a2a] border border-[var(--border)] bg-[var(--bg-primary)] rounded-lg">
      {systems.map((sys) => (
        <div key={sys.name} className="p-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between hover:bg-[#1a1a1a] transition-colors">
          <div>
            <h3 className="font-bold text-sm text-[#e5e2e1]" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
              {publicStatusName(sys.name)}
            </h3>
          </div>

          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: statusColor(sys.status) }} />
            <span
              className="text-xs font-bold uppercase tracking-wider font-mono"
              style={{ color: statusColor(sys.status) }}
            >
              {sys.status}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

export default async function StatusPage() {
  const currentTime = new Date().toUTCString();
  const systems = await getSystemChecks();

  const operationalCount = systems.filter((s) => s.status === "Operational").length;
  const allOperational = operationalCount === systems.length;
  const bannerColor = allOperational ? "var(--accent)" : "#f5a623";

  return (
    <div className="min-h-screen bg-[#0e0e0e] text-[#e5e2e1] flex flex-col" style={{ fontFamily: "'Inter', sans-serif" }}>
      <PublicHeader badge="SYSTEM MONITOR" />

      {/* Main Content */}
      <main className="flex-1 max-w-4xl w-full mx-auto p-8 py-16">
        {/* Banner */}
        <div className="p-8 bg-[var(--bg-primary)] border border-[var(--border)] rounded-lg mb-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-4 h-4 rounded-full animate-pulse" style={{ backgroundColor: bannerColor }} />
            <div>
              <h1 className="text-2xl font-bold text-white" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                {allOperational ? "All Systems Operational" : "Partial System Disruption"}
              </h1>
              <p className="text-xs text-[var(--text-muted)] mt-1 font-mono">
                {allOperational
                  ? "All live checks passed."
                  : "One or more subsystems are degraded or reporting an unknown state — see below."}
              </p>
            </div>
          </div>
          <span
            className="text-xs font-mono px-3 py-1 border rounded-sm"
            style={{ color: bannerColor, backgroundColor: `${bannerColor}1a`, borderColor: `${bannerColor}33` }}
          >
            {formatOperationalSummary(operationalCount, systems.length)}
          </span>
        </div>

        <p className="text-xs text-[var(--text-muted)] font-mono mb-12">
          Live checks run when this page loads. This is not a historical uptime figure.
        </p>

        {/* System List */}
        <section className="space-y-4 mb-12">
          <h2 className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-widest mb-4" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
            Subsystem Operational Metrics
          </h2>

          <StatusSystemList systems={systems} />
        </section>

        {/* Timestamp */}
        <div className="text-center text-xs font-mono text-[var(--text-muted)] pt-8 border-t border-[#2a2a2a]">
          Last updated: {currentTime}
        </div>
      </main>

      {/* Footer */}
      <footer className="p-6 border-t border-[#2a2a2a] text-center text-xs text-[var(--text-muted)] font-mono">
        Blue Beacon Research Operational Dashboard • Automated Health Protocol
      </footer>
      <LegalDisclaimerFooter />
    </div>
  );
}
