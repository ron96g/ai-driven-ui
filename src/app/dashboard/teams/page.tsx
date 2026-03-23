"use client";

import { useState, useMemo } from "react";
import { useQuery } from "@apollo/client/react";
import { GET_TEAMS, GET_DASHBOARD_STATS } from "@/graphql/queries/teams";
import Link from "next/link";
import { ErrorState } from "@/components/ui/ErrorState";
import { TeamCardSkeleton } from "@/components/ui/Skeleton";
import { CreateTeamModal } from "@/components/teams/CreateTeamModal";
import { useEnvironment } from "@/lib/environment-context";

interface Team {
  id: string;
  name: string;
  description: string;
  memberCount: number;
  activeProjects: number;
  techStack: string[];
}

interface DashboardStats {
  totalSquads: number;
  totalEngineers: number;
  orgHealth: number;
}

export default function TeamsPage() {
  const { current: env, selectedId: environmentId } = useEnvironment();
  const { data: teamsData, loading: teamsLoading, error: teamsError, refetch } = useQuery<{ teams: Team[] }>(GET_TEAMS, {
    variables: { environmentId },
  });
  const { data: statsData } = useQuery<{ dashboardStats: DashboardStats }>(GET_DASHBOARD_STATS, {
    variables: { environmentId },
  });

  const [search, setSearch] = useState("");
  const [createOpen, setCreateOpen] = useState(false);

  const teams = teamsData?.teams ?? [];
  const stats = statsData?.dashboardStats;

  const filteredTeams = useMemo(() => {
    let result = teams;
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          t.techStack.some((s) => s.toLowerCase().includes(q)),
      );
    }
    return result;
  }, [teams, search]);

  return (
    <>
      {/* Header */}
      <header className="mb-12 flex justify-between items-end">
        <div className="max-w-2xl">
          <h1
            className="text-5xl font-black tracking-tighter leading-none mb-4"
            style={{ fontFamily: "var(--font-manrope), Manrope, sans-serif", color: "var(--dl-text)" }}
          >
            Developer{" "}
            <span style={{ color: "var(--dl-accent)" }}>Teams</span>
          </h1>
          <p className="text-lg font-medium leading-relaxed" style={{ color: "var(--dl-text-secondary)" }}>
            Orchestrate talent across high-velocity engineering squads. Monitor
            capacity and architectural ownership.
          </p>
          {env && (
            <div className="flex items-center gap-2 mt-3">
              <span className="h-2.5 w-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: env.color }} />
              <span className="text-xs font-bold uppercase tracking-wider" style={{ color: env.color }}>
                {env.name} Environment
              </span>
            </div>
          )}
        </div>
        <button
          onClick={() => setCreateOpen(true)}
          className="flex items-center gap-2 text-white px-6 py-3 rounded-xl font-bold shadow-lg hover:scale-[1.02] active:scale-95 transition-all"
          style={{ background: "linear-gradient(to bottom right, var(--dl-accent-dark), var(--dl-accent))", boxShadow: "0 10px 15px -3px color-mix(in srgb, var(--dl-accent-dark) 20%, transparent)" }}
        >
          <span className="material-symbols-outlined">add</span>
          Create Team
        </button>
      </header>

      {/* Stats tonal bar */}
      <div className="grid grid-cols-3 gap-6 mb-8">
        {[
          { label: "Total Squads", value: stats?.totalSquads ?? "—" },
          { label: "Total Engineers", value: stats?.totalEngineers ?? "—" },
          { label: "Org Health", value: stats ? `${stats.orgHealth}%` : "—", highlight: true },
        ].map((item) => (
          <div key={item.label} className="p-6 rounded-2xl flex flex-col gap-1" style={{ backgroundColor: "var(--dl-bg-tinted)" }}>
            <span className="text-xs font-bold uppercase tracking-widest" style={{ color: "var(--dl-accent)" }}>
              {item.label}
            </span>
            <span
              className="text-3xl font-black"
              style={{ fontFamily: "var(--font-manrope), Manrope, sans-serif", color: item.highlight ? "var(--dl-success)" : "var(--dl-text)" }}
            >
              {item.value}
            </span>
          </div>
        ))}
      </div>

      {/* Search bar */}
      <div className="mb-8 flex flex-wrap items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <span className="material-symbols-outlined pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[20px] text-on-surface-variant">
            search
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search teams, tech stack…"
            className="w-full rounded-xl border border-outline-variant bg-surface-container-lowest py-2.5 pl-10 pr-4 text-sm text-on-surface placeholder:text-on-surface-variant/60 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>
      </div>

      {/* Error state */}
      {teamsError && (
        <ErrorState
          message={teamsError.message}
          onRetry={() => refetch()}
          className="mb-8"
        />
      )}

      {/* Team bento grid */}
      {teamsLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <TeamCardSkeleton key={i} />
          ))}
        </div>
      ) : filteredTeams.length === 0 && !teamsError ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <span className="material-symbols-outlined mb-3 text-[48px] text-on-surface-variant/40">
            group_off
          </span>
          <p className="text-lg font-semibold text-on-surface-variant">No teams found</p>
          <p className="text-sm text-on-surface-variant/70">Try adjusting your search.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
          {filteredTeams.map((team, index) => (
            <div
              key={team.id}
              className="group relative rounded-3xl p-8 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden"
              style={{ backgroundColor: "var(--dl-bg-elevated)", animation: `fade-in-up 0.4s ease-out ${index * 0.06}s both` }}
            >
              {/* Background circle decoration */}
              <div className="absolute top-0 right-0 w-32 h-32 rounded-full -mr-16 -mt-16 transition-transform group-hover:scale-150 pointer-events-none" style={{ backgroundColor: "color-mix(in srgb, var(--dl-accent) 5%, transparent)" }} />

              <div className="flex justify-between items-start mb-6">
                <div className="p-3 rounded-2xl" style={{ backgroundColor: "var(--dl-bg-tinted-hover)" }}>
                  <span className="material-symbols-outlined text-3xl" style={{ color: "var(--dl-accent)" }}>
                    groups
                  </span>
                </div>
              </div>

              <h3
                className="text-2xl font-black mb-2"
                style={{ fontFamily: "var(--font-manrope), Manrope, sans-serif", color: "var(--dl-text)" }}
              >
                {team.name}
              </h3>
              <p className="text-sm font-medium mb-8 leading-relaxed" style={{ color: "var(--dl-text-secondary)" }}>
                {team.description}
              </p>

              <div className="flex flex-col gap-4">
                <div className="flex justify-between items-center text-sm font-semibold pb-4" style={{ borderBottom: "1px solid var(--dl-bg-tinted-hover)" }}>
                  <span style={{ color: "var(--dl-text-secondary)" }}>Member Count</span>
                  <div className="flex items-center gap-2">
                    <span style={{ color: "var(--dl-text)" }}>{team.memberCount}</span>
                    <span className="material-symbols-outlined text-xs" style={{ color: "var(--dl-accent)" }}>person</span>
                  </div>
                </div>
                <div className="flex justify-between items-center text-sm font-semibold">
                  <span style={{ color: "var(--dl-text-secondary)" }}>Active Projects</span>
                  <div className="flex items-center gap-3">
                    {Array.from({ length: team.activeProjects }).map((_, i) => (
                      <span key={i} className="h-2 w-2 rounded-full" style={{ backgroundColor: "var(--dl-accent)" }} />
                    ))}
                    <span className="ml-1" style={{ color: "var(--dl-text)" }}>{team.activeProjects}</span>
                  </div>
                </div>
              </div>

              <Link href={`/dashboard/teams/${team.id}`}>
                <button className="mt-8 w-full py-2.5 text-sm font-bold rounded-xl transition-colors" style={{ color: "var(--dl-accent-dark)", border: "1px solid var(--dl-border)" }}>
                  View Squad Specs
                </button>
              </Link>
            </div>
          ))}
        </div>
      )}

      {/* Floating action button */}
      <button
        onClick={() => setCreateOpen(true)}
        className="fixed bottom-8 right-8 h-14 w-14 text-white rounded-full shadow-xl flex items-center justify-center hover:scale-110 transition-transform z-50"
        style={{ background: "linear-gradient(to bottom right, var(--dl-accent-dark), var(--dl-accent))", boxShadow: "0 20px 25px -5px color-mix(in srgb, var(--dl-accent-dark) 30%, transparent)" }}
      >
        <span className="material-symbols-outlined">add</span>
      </button>

      {/* Create Team modal */}
      <CreateTeamModal open={createOpen} onClose={() => setCreateOpen(false)} environmentId={environmentId} />
    </>
  );
}
