"use client";

import { useState, useMemo } from "react";
import { useQuery } from "@apollo/client/react";
import { GET_APPLICATIONS } from "@/graphql/queries/applications";
import Link from "next/link";
import { ErrorState } from "@/components/ui/ErrorState";
import { AppRowSkeleton } from "@/components/ui/Skeleton";
import { FeatureBadgeCompact } from "@/components/ui/FeatureBadge";
import type { Feature } from "@/components/ui/FeatureBadge";
import { RegisterAppModal } from "@/components/applications/RegisterAppModal";
import { useEnvironment } from "@/lib/environment-context";
import { toast } from "sonner";

const STATUS_COLORS: Record<string, string> = {
  HEALTHY: "text-[#006b1b] bg-[#006b1b]/10",
  WARNING: "text-amber-700 bg-amber-100",
  DOWN: "text-[#ba1a1a] bg-[#ba1a1a]/10",
};

const STATUS_DOTS: Record<string, string> = {
  HEALTHY: "bg-[#006b1b]",
  WARNING: "bg-amber-400",
  DOWN: "bg-[#ba1a1a]",
};

interface Application {
  id: string;
  name: string;
  description: string;
  status: string;
  category: string;
  team: { id: string; name: string };
  features: Feature[];
}

interface DashboardStats {
  globalHealth: number;
  securityAuditStatus: string;
  lastScanAgo: string;
}

type SortKey = "name" | "status";

export default function ApplicationsPage() {
  const { current: env, selectedId: environmentId } = useEnvironment();
  const { data, loading, error, refetch } = useQuery<{
    applications: Application[];
    dashboardStats: DashboardStats;
  }>(GET_APPLICATIONS, {
    variables: { environmentId },
  });

  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("name");
  const [registerOpen, setRegisterOpen] = useState(false);

  const applications = data?.applications ?? [];
  const stats = data?.dashboardStats;

  const filtered = useMemo(() => {
    let result = [...applications];
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (a) =>
          a.name.toLowerCase().includes(q) ||
          a.category.toLowerCase().includes(q) ||
          a.team?.name.toLowerCase().includes(q),
      );
    }
    result.sort((a, b) => {
      if (sortKey === "name") return a.name.localeCompare(b.name);
      if (sortKey === "status") return a.status.localeCompare(b.status);
      return 0;
    });
    return result;
  }, [applications, search, sortKey]);

  // Group by category after filter/sort
  const grouped = filtered.reduce<Record<string, Application[]>>((acc, app) => {
    (acc[app.category] = acc[app.category] ?? []).push(app);
    return acc;
  }, {});

  function handleExport() {
    const header = "Name,Status,Team,Category\n";
    const rows = applications.map((a) =>
      [
        a.name,
        a.status,
        a.team?.name ?? "",
        a.category,
      ].join(","),
    );
    const csv = header + rows.join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "applications-report.csv";
    link.click();
    URL.revokeObjectURL(url);
    toast.success("Report exported");
  }

  const SortBtn = ({ label, k }: { label: string; k: SortKey }) => (
    <button
      onClick={() => setSortKey(k)}
      className={`flex items-center gap-1 text-xs font-bold uppercase tracking-widest transition-colors ${
        sortKey === k ? "" : "hover:text-[var(--dl-accent-dark)]"
      }`}
      style={{ color: sortKey === k ? "var(--dl-accent-dark)" : "var(--dl-text-secondary)" }}
    >
      {label}
      {sortKey === k && (
        <span className="material-symbols-outlined text-[14px]">arrow_downward</span>
      )}
    </button>
  );

  return (
    <>
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-2 text-sm mb-8" style={{ color: "var(--dl-text-secondary)" }}>
        <span>Dashboard</span>
        <span className="material-symbols-outlined text-[14px]">chevron_right</span>
        <span className="font-semibold" style={{ color: "var(--dl-text)" }}>Applications</span>
      </nav>

      {/* Header */}
      <header className="mb-8 flex justify-between items-end">
        <div>
          <h1
            className="text-4xl font-black tracking-tighter mb-2"
            style={{ fontFamily: "var(--font-manrope), Manrope, sans-serif", color: "var(--dl-text)" }}
          >
            Applications
          </h1>
          <p className="font-medium" style={{ color: "var(--dl-text-secondary)" }}>
            Manage and monitor registered applications across all teams.
          </p>
          {env && (
            <div className="flex items-center gap-2 mt-2">
              <span className="h-2.5 w-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: env.color }} />
              <span className="text-xs font-bold uppercase tracking-wider" style={{ color: env.color }}>
                {env.name} Environment
              </span>
            </div>
          )}
        </div>
        <div className="flex gap-3">
          <button
            onClick={handleExport}
            className="flex items-center gap-2 border px-5 py-2.5 rounded-xl font-semibold text-sm hover:bg-[var(--dl-bg-tinted)] transition-colors"
            style={{ borderColor: "var(--dl-border)", color: "var(--dl-accent-dark)" }}
          >
            <span className="material-symbols-outlined text-[18px]">download</span>
            Export Report
          </button>
          <button
            onClick={() => setRegisterOpen(true)}
            className="flex items-center gap-2 text-white px-5 py-2.5 rounded-xl font-semibold text-sm shadow-md hover:scale-[1.02] transition-all"
            style={{ background: "linear-gradient(to bottom right, var(--dl-accent-dark), var(--dl-accent))", boxShadow: "0 4px 6px -1px color-mix(in srgb, var(--dl-accent-dark) 20%, transparent)" }}
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            Register New App
          </button>
        </div>
      </header>

      {/* Search + Sort bar */}
      <div className="mb-8 flex flex-wrap items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <span className="material-symbols-outlined pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[20px] text-on-surface-variant">
            search
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, team, category…"
            className="w-full rounded-xl border border-outline-variant bg-surface-container-lowest py-2.5 pl-10 pr-4 text-sm text-on-surface placeholder:text-on-surface-variant/60 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>
        <div className="flex items-center gap-1 text-xs" style={{ color: "var(--dl-text-secondary)" }}>
          <span className="font-semibold mr-1">Sort:</span>
          <SortBtn label="Name" k="name" />
          <span style={{ color: "var(--dl-border)" }}>·</span>
          <SortBtn label="Status" k="status" />
        </div>
      </div>

      {/* Error state */}
      {error && (
        <ErrorState message={error.message} onRetry={() => refetch()} className="mb-8" />
      )}

      {/* Application groups */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <AppRowSkeleton key={i} />
          ))}
        </div>
      ) : filtered.length === 0 && !error ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <span className="material-symbols-outlined mb-3 text-[48px] text-on-surface-variant/40">
            deployed_code_off
          </span>
          <p className="text-lg font-semibold text-on-surface-variant">No applications found</p>
          <p className="text-sm text-on-surface-variant/70">Try adjusting your search.</p>
        </div>
      ) : (
        <div className="space-y-10">
          {Object.entries(grouped).map(([category, apps], groupIdx) => (
            <div key={category} style={{ animation: `fade-in-up 0.4s ease-out ${groupIdx * 0.1}s both` }}>
              {/* Category divider */}
              <div className="flex items-center gap-4 mb-4">
                <div className="h-px flex-1" style={{ backgroundColor: "var(--dl-border)" }} />
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-xl" style={{ color: "var(--dl-accent-dark)" }}>
                    {category === "Infrastructure" ? "dns" : "settings_applications"}
                  </span>
                  <span
                    className="font-black text-sm tracking-wide uppercase"
                    style={{ fontFamily: "var(--font-manrope), Manrope, sans-serif", color: "var(--dl-text)" }}
                  >
                    {category}
                  </span>
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full" style={{ backgroundColor: "var(--dl-bg-tinted-hover)", color: "var(--dl-accent-dark)" }}>
                    {apps.length}
                  </span>
                </div>
                <div className="h-px flex-1" style={{ backgroundColor: "var(--dl-border)" }} />
              </div>

              {/* Table */}
              <div className="rounded-3xl overflow-hidden shadow-sm" style={{ backgroundColor: "var(--dl-bg-elevated)" }}>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b" style={{ borderColor: "var(--dl-bg-tinted-hover)" }}>
                      <th className="text-left px-6 py-4 text-xs font-bold uppercase tracking-widest" style={{ color: "var(--dl-text-secondary)" }}>
                        Application
                      </th>
                      <th className="text-left px-6 py-4 text-xs font-bold uppercase tracking-widest" style={{ color: "var(--dl-text-secondary)" }}>
                        Status
                      </th>
                       <th className="text-left px-6 py-4 text-xs font-bold uppercase tracking-widest" style={{ color: "var(--dl-text-secondary)" }}>
                         Team
                       </th>
                       <th className="text-left px-6 py-4 text-xs font-bold uppercase tracking-widest" style={{ color: "var(--dl-text-secondary)" }}>
                         Features
                       </th>
                       <th className="px-6 py-4" />
                    </tr>
                  </thead>
                  <tbody>
                    {apps.map((app, idx) => (
                      <tr
                        key={app.id}
                        className={`${idx < apps.length - 1 ? "border-b" : ""} hover:bg-[var(--dl-bg)] transition-colors`}
                        style={idx < apps.length - 1 ? { borderColor: "var(--dl-bg-tinted-hover)" } : undefined}
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="p-2 rounded-xl" style={{ backgroundColor: "var(--dl-bg-tinted-hover)" }}>
                              <span className="material-symbols-outlined text-lg" style={{ color: "var(--dl-accent)" }}>
                                deployed_code
                              </span>
                            </div>
                            <span className="font-semibold" style={{ color: "var(--dl-text)" }}>{app.name}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <span className={`h-2 w-2 rounded-full ${STATUS_DOTS[app.status] ?? "bg-stone-400"}`} />
                            <span
                              className={`text-xs font-bold px-2.5 py-1 rounded-full ${STATUS_COLORS[app.status] ?? ""}`}
                              style={!STATUS_COLORS[app.status] ? { color: "var(--dl-text-secondary)", backgroundColor: "var(--dl-bg-tinted-deep)" } : undefined}
                            >
                              {app.status}
                            </span>
                          </div>
                        </td>
                         <td className="px-6 py-4">
                           <Link
                             href={`/dashboard/teams/${app.team?.id}`}
                             className="font-medium hover:underline text-xs"
                             style={{ color: "var(--dl-accent-dark)" }}
                           >
                             {app.team?.name}
                           </Link>
                         </td>
                         <td className="px-6 py-4">
                           <FeatureBadgeCompact features={app.features ?? []} />
                         </td>
                         <td className="px-6 py-4">
                          <Link href={`/dashboard/applications/${app.id}`}>
                            <button className="text-xs font-semibold hover:text-[var(--dl-accent)] flex items-center gap-1 transition-colors" style={{ color: "var(--dl-accent-dark)" }}>
                              View
                              <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                            </button>
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Stats footer bento */}
      <div className="grid grid-cols-2 gap-6 mt-12">
        <div className="rounded-3xl p-8" style={{ backgroundColor: "var(--dl-bg-tinted)" }}>
          <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: "var(--dl-accent)" }}>
            Global Health
          </p>
          <p
            className="text-4xl font-black"
            style={{ fontFamily: "var(--font-manrope), Manrope, sans-serif", color: "var(--dl-success)" }}
          >
            {stats?.globalHealth ?? "—"}%
          </p>
        </div>
        <div className="rounded-3xl p-8 text-white" style={{ background: "linear-gradient(to bottom right, var(--dl-accent-dark), var(--dl-accent))" }}>
          <p className="text-xs font-bold text-white/70 uppercase tracking-widest mb-2">
            Security Audit
          </p>
          <p
            className="text-2xl font-black"
            style={{ fontFamily: "var(--font-manrope), Manrope, sans-serif" }}
          >
            {stats?.securityAuditStatus ?? "—"}
          </p>
          <p className="text-xs text-white/60 mt-1">Last scan {stats?.lastScanAgo}</p>
        </div>
      </div>

      {/* Register modal */}
      <RegisterAppModal open={registerOpen} onClose={() => setRegisterOpen(false)} environmentId={environmentId} />
    </>
  );
}
