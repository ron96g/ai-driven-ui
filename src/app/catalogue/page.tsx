"use client";

import { useState } from "react";
import { useQuery } from "@apollo/client/react";
import { toast } from "sonner";
import { GET_CATALOGUE_SPECS } from "@/graphql/queries/catalogue";
import { GET_EVENT_SPECS } from "@/graphql/queries/events";
import Link from "next/link";
import { ErrorState } from "@/components/ui";
import { CatalogueBentoSkeleton } from "@/components/ui/Skeleton";
import { RegisterSpecModal } from "@/components/catalogue/RegisterSpecModal";

const STATUS_COLORS: Record<string, string> = {
  STABLE: "text-[#006b1b] bg-[#006b1b]/10",
  BETA: "text-amber-700 bg-amber-100",
  DEPRECATED: "text-[#ba1a1a] bg-[#ba1a1a]/10",
};

interface ExposureEnvInfo {
  id: string;
  application: {
    id: string;
    environment: { id: string; name: string; color: string };
    team: { id: string; name: string };
  };
}

interface ApiSpec {
  id: string;
  name: string;
  description: string;
  version: string;
  status: string;
  maintainedBy: string;
  tags: string[];
  updatedAt: string;
  featured: boolean;
  exposures: ExposureEnvInfo[];
}

interface EventSpec {
  id: string;
  name: string;
  description: string;
  version: string;
  status: string;
  maintainedBy: string;
  tags: string[];
  updatedAt: string;
  featured: boolean;
  eventTypes: { id: string; eventName: string; summary: string }[];
  exposures: ExposureEnvInfo[];
}

/** Deduplicated environment dots with team tooltip */
function EnvDots({ exposures, muted = false }: { exposures: ExposureEnvInfo[]; muted?: boolean }) {
  if (exposures.length === 0) {
    return (
      <span className="flex items-center gap-1 text-[10px] font-semibold" style={{ color: muted ? "rgba(255,255,255,0.4)" : "var(--dl-text-secondary)", opacity: 0.7 }}>
        <span className="material-symbols-outlined text-[12px]">cloud_off</span>
        No exposures
      </span>
    );
  }

  // Deduplicate by environment ID, collect team names per env
  const envMap = new Map<string, { env: { id: string; name: string; color: string }; teams: string[] }>();
  for (const exp of exposures) {
    const key = exp.application.environment.id;
    const entry = envMap.get(key);
    if (entry) {
      if (!entry.teams.includes(exp.application.team.name)) {
        entry.teams.push(exp.application.team.name);
      }
    } else {
      envMap.set(key, { env: exp.application.environment, teams: [exp.application.team.name] });
    }
  }

  return (
    <div className="flex items-center gap-1.5">
      {[...envMap.values()].map(({ env, teams }) => (
        <div key={env.id} className="group relative">
          <span
            className="block h-2.5 w-2.5 rounded-full ring-2 ring-white/20"
            style={{ backgroundColor: env.color }}
          />
          <div
            className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1.5 rounded-lg text-[10px] font-bold text-white whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity z-50"
            style={{ backgroundColor: "var(--dl-text)" }}
          >
            {env.name} — {teams.join(", ")}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function CataloguePage() {
  const [search, setSearch] = useState("");
  const [registerOpen, setRegisterOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"apis" | "events">("apis");

  const { data, loading, error, refetch } = useQuery<{ catalogueSpecs: ApiSpec[] }>(
    GET_CATALOGUE_SPECS,
    {
      variables: {
        search: search || undefined,
      },
    }
  );

  const { data: eventData, loading: eventLoading, error: eventError, refetch: eventRefetch } = useQuery<{ eventSpecs: EventSpec[] }>(
    GET_EVENT_SPECS,
    {
      variables: {
        search: search || undefined,
      },
    }
  );

  const specs = data?.catalogueSpecs ?? [];
  const featured = specs.find((s) => s.featured);
  const rest = specs.filter((s) => s !== featured);

  const eventSpecs = eventData?.eventSpecs ?? [];
  const eventFeatured = eventSpecs.filter((s) => s.featured);
  const eventRest = eventSpecs.filter((s) => !s.featured);

  const isLoading = activeTab === "apis" ? loading : eventLoading;
  const hasError = activeTab === "apis" ? error : eventError;

  if (hasError) {
    return <ErrorState message={hasError.message} onRetry={() => activeTab === "apis" ? refetch() : eventRefetch()} />;
  }

  return (
    <main id="main-content" className="max-w-7xl mx-auto px-8 py-12">
      <RegisterSpecModal open={registerOpen} onClose={() => setRegisterOpen(false)} />
      {/* Editorial header */}
      <div className="mb-10">
        <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: "var(--dl-accent)" }}>
          Technical Inventory
        </p>
        <h1
          className="text-5xl font-black tracking-tighter mb-4"
          style={{ fontFamily: "var(--font-manrope), Manrope, sans-serif", color: "var(--dl-text)" }}
        >
          Catalogue
        </h1>
        <p className="text-lg font-medium max-w-2xl leading-relaxed" style={{ color: "var(--dl-text-secondary)" }}>
          Discover, explore, and integrate with the organisation&apos;s APIs, event streams, and
          service specifications.
        </p>
      </div>

      {/* Search */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="flex items-center px-4 py-2 rounded-xl gap-2 focus-within:ring-1 ring-[#e20074]/20" style={{ backgroundColor: "var(--dl-bg-tinted)" }}>
            <span className="material-symbols-outlined text-[18px]" style={{ color: "var(--dl-text-secondary)" }}>search</span>
            <input
              className="bg-transparent border-none outline-none text-sm w-64 font-medium placeholder:text-[#5b3f46]/60"
              placeholder={activeTab === "apis" ? "Search APIs..." : "Search event streams..."}
              style={{ color: "var(--dl-text)" }}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button
            onClick={() => toast.info("Advanced filters coming soon")}
            className="flex items-center gap-2 border px-4 py-2 rounded-xl text-sm font-semibold hover:bg-[var(--dl-bg-tinted)] transition-colors"
            style={{ borderColor: "var(--dl-border)", color: "var(--dl-accent-dark)" }}
          >
            <span className="material-symbols-outlined text-[16px]">tune</span>
            Advanced Filters
          </button>
        </div>
      </div>

      {/* Tab toggle */}
      <div className="flex items-center gap-1 mb-10 p-1 rounded-xl w-fit" style={{ backgroundColor: "var(--dl-bg-tinted)" }}>
        <button
          onClick={() => setActiveTab("apis")}
          className="flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-bold transition-all"
          style={
            activeTab === "apis"
              ? { backgroundColor: "var(--dl-bg-elevated)", color: "var(--dl-text)", boxShadow: "0 1px 3px rgba(0,0,0,0.1)" }
              : { color: "var(--dl-text-secondary)" }
          }
        >
          <span className="material-symbols-outlined text-[18px]">api</span>
          APIs
          <span className="text-[10px] font-black px-1.5 py-0.5 rounded-full" style={{ backgroundColor: activeTab === "apis" ? "var(--dl-bg-tinted)" : "transparent", color: "var(--dl-text-secondary)" }}>
            {specs.length}
          </span>
        </button>
        <button
          onClick={() => setActiveTab("events")}
          className="flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-bold transition-all"
          style={
            activeTab === "events"
              ? { backgroundColor: "var(--dl-bg-elevated)", color: "var(--dl-text)", boxShadow: "0 1px 3px rgba(0,0,0,0.1)" }
              : { color: "var(--dl-text-secondary)" }
          }
        >
          <span className="material-symbols-outlined text-[18px]">electric_bolt</span>
          Events
          <span className="text-[10px] font-black px-1.5 py-0.5 rounded-full" style={{ backgroundColor: activeTab === "events" ? "var(--dl-bg-tinted)" : "transparent", color: "var(--dl-text-secondary)" }}>
            {eventSpecs.length}
          </span>
        </button>
      </div>

      {/* Bento grid */}
      {isLoading ? (
        <CatalogueBentoSkeleton />
      ) : activeTab === "apis" ? (
        /* ── API Specs Tab ─────────────────────────────────────────────── */
        specs.length === 0 ? (
          <div className="text-center py-20" style={{ color: "var(--dl-text-secondary)" }}>No specifications found.</div>
        ) : (
        <>
          <div className="grid grid-cols-12 gap-6 mb-6">
            {/* Featured card */}
            {featured && (
              <Link href={`/catalogue/${featured.id}`} className="col-span-8 group" style={{ animation: "fade-in-up 0.4s ease-out both" }}>
                <div className="relative rounded-3xl p-8 shadow-sm h-full overflow-hidden hover:shadow-lg transition-all duration-300" style={{ backgroundColor: "var(--dl-bg-elevated)" }}>
                  <div className="absolute inset-0 bg-gradient-to-br from-[#b5005b]/5 to-[#e20074]/5 pointer-events-none" />
                  <div className="flex justify-between items-start mb-6">
                    <div className="p-3 rounded-2xl" style={{ backgroundColor: "var(--dl-bg-tinted-hover)" }}>
                      <span className="material-symbols-outlined text-4xl" style={{ color: "var(--dl-accent)" }}>
                        api
                      </span>
                    </div>
                    <span className={`text-xs font-bold px-3 py-1 rounded-full ${STATUS_COLORS[featured.status] ?? ""}`}>
                      {featured.status}
                    </span>
                  </div>
                  <h2
                    className="text-2xl font-black mb-2"
                    style={{ fontFamily: "var(--font-manrope), Manrope, sans-serif", color: "var(--dl-text)" }}
                  >
                    {featured.name}
                  </h2>
                  <p className="font-medium text-sm leading-relaxed mb-6" style={{ color: "var(--dl-text-secondary)" }}>
                    {featured.description}
                  </p>
                  <div className="flex items-center justify-between">
                    <div className="flex gap-2 flex-wrap">
                      {featured.tags.map((tag) => (
                        <span key={tag} className="text-xs font-semibold px-3 py-1 rounded-full" style={{ backgroundColor: "var(--dl-bg-tinted)", color: "var(--dl-accent-dark)" }}>
                          {tag}
                        </span>
                      ))}
                    </div>
                    <span className="text-xs font-mono font-semibold px-3 py-1 rounded-lg" style={{ color: "var(--dl-accent-dark)", backgroundColor: "var(--dl-bg-tinted)" }}>
                      {featured.version}
                    </span>
                  </div>
                  <p className="text-xs mt-3" style={{ color: "color-mix(in srgb, var(--dl-text-secondary) 60%, transparent)" }}>Maintained by {featured.maintainedBy}</p>
                  <div className="mt-3">
                    <EnvDots exposures={featured.exposures ?? []} />
                  </div>
                </div>
              </Link>
            )}

            {/* Secondary card (first non-featured) */}
            {rest.length > 0 && (
              <Link href={`/catalogue/${rest[0].id}`} className="col-span-4 group" style={{ animation: "fade-in-up 0.4s ease-out 0.08s both" }}>
                <div className="bg-gradient-to-br from-[#3e2b30] to-[#27171b] rounded-3xl p-8 h-full text-white hover:shadow-lg transition-all duration-300">
                  <div className="flex justify-between items-start mb-6">
                    <div className="p-3 bg-white/10 rounded-2xl">
                      <span className="material-symbols-outlined text-white text-3xl">
                        api
                      </span>
                    </div>
                    <span className={`text-xs font-bold px-3 py-1 rounded-full ${STATUS_COLORS[rest[0].status] ?? ""}`}>
                      {rest[0].status}
                    </span>
                  </div>
                  <h3
                    className="text-xl font-black mb-2"
                    style={{ fontFamily: "var(--font-manrope), Manrope, sans-serif" }}
                  >
                    {rest[0].name}
                  </h3>
                  <p className="text-white/60 text-sm leading-relaxed mb-4">{rest[0].description}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-semibold text-[#ffb1c6] bg-white/10 px-3 py-1 rounded-lg">
                      {rest[0].version}
                    </span>
                    <EnvDots exposures={rest[0].exposures ?? []} muted />
                  </div>
                </div>
              </Link>
            )}
          </div>

          {/* Regular cards */}
          <div className="grid grid-cols-12 gap-6 mb-12">
            {rest.slice(1).map((spec, index) => (
              <Link key={spec.id} href={`/catalogue/${spec.id}`} className="col-span-4 group" style={{ animation: `fade-in-up 0.4s ease-out ${index * 0.06}s both` }}>
                <div className="rounded-3xl p-6 shadow-sm h-full hover:shadow-lg transition-all duration-300" style={{ backgroundColor: "var(--dl-bg-elevated)" }}>
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-3 rounded-2xl" style={{ backgroundColor: "var(--dl-bg-tinted-hover)" }}>
                      <span className="material-symbols-outlined text-2xl" style={{ color: "var(--dl-accent)" }}>
                        api
                      </span>
                    </div>
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${STATUS_COLORS[spec.status] ?? ""}`}>
                      {spec.status}
                    </span>
                  </div>
                  <h3
                    className="text-lg font-black mb-2"
                    style={{ fontFamily: "var(--font-manrope), Manrope, sans-serif", color: "var(--dl-text)" }}
                  >
                    {spec.name}
                  </h3>
                  <p className="text-xs font-medium leading-relaxed mb-4" style={{ color: "var(--dl-text-secondary)" }}>
                    {spec.description}
                  </p>
                  <div className="flex items-center justify-between mt-auto">
                    <span className="text-xs font-mono px-2.5 py-1 rounded-lg" style={{ color: "var(--dl-accent-dark)", backgroundColor: "var(--dl-bg-tinted)" }}>
                      {spec.version}
                    </span>
                    <div className="flex items-center gap-3">
                      <EnvDots exposures={spec.exposures ?? []} />
                      <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${STATUS_COLORS[spec.status] ?? ""}`}>
                        {spec.status}
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </>
        )
      ) : (
        /* ── Event Specs Tab ───────────────────────────────────────────── */
        eventSpecs.length === 0 ? (
          <div className="text-center py-20" style={{ color: "var(--dl-text-secondary)" }}>No event specifications found.</div>
        ) : (
          <>
            <div className="grid grid-cols-12 gap-6 mb-6">
              {/* Featured event cards */}
              {eventFeatured.map((es, idx) => (
                <Link key={es.id} href={`/catalogue/events/${es.id}`} className={idx === 0 ? "col-span-8 group" : "col-span-4 group"} style={{ animation: `fade-in-up 0.4s ease-out ${idx * 0.08}s both` }}>
                  <div className={`relative rounded-3xl p-8 shadow-sm h-full overflow-hidden hover:shadow-lg transition-all duration-300 ${idx === 0 ? "" : "bg-gradient-to-br from-[#3e2b30] to-[#27171b] text-white"}`} style={idx === 0 ? { backgroundColor: "var(--dl-bg-elevated)" } : undefined}>
                    {idx === 0 && <div className="absolute inset-0 bg-gradient-to-br from-[#b5005b]/5 to-[#e20074]/5 pointer-events-none" />}
                    <div className="flex justify-between items-start mb-6">
                      <div className={`p-3 rounded-2xl ${idx === 0 ? "" : "bg-white/10"}`} style={idx === 0 ? { backgroundColor: "var(--dl-bg-tinted-hover)" } : undefined}>
                        <span className={`material-symbols-outlined ${idx === 0 ? "text-4xl" : "text-3xl"}`} style={idx === 0 ? { color: "var(--dl-accent)" } : { color: "white" }}>
                          electric_bolt
                        </span>
                      </div>
                      <span className={`text-xs font-bold px-3 py-1 rounded-full ${STATUS_COLORS[es.status] ?? ""}`}>
                        {es.status}
                      </span>
                    </div>
                    <h2
                      className={`${idx === 0 ? "text-2xl" : "text-xl"} font-black mb-2`}
                      style={{ fontFamily: "var(--font-manrope), Manrope, sans-serif", color: idx === 0 ? "var(--dl-text)" : undefined }}
                    >
                      {es.name}
                    </h2>
                    <p className={`text-sm leading-relaxed mb-4 ${idx === 0 ? "font-medium" : "text-white/60"}`} style={idx === 0 ? { color: "var(--dl-text-secondary)" } : undefined}>
                      {es.description}
                    </p>
                    <div className="flex items-center gap-2 mb-4 flex-wrap">
                      {es.eventTypes.map((et) => (
                        <span key={et.id} className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-lg" style={idx === 0 ? { backgroundColor: "var(--dl-bg-tinted)", color: "var(--dl-accent-dark)" } : { backgroundColor: "rgba(255,255,255,0.1)", color: "#ffb1c6" }}>
                          {et.eventName}
                        </span>
                      ))}
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex gap-2 flex-wrap">
                        {es.tags.slice(0, 3).map((tag) => (
                          <span key={tag} className="text-xs font-semibold px-3 py-1 rounded-full" style={idx === 0 ? { backgroundColor: "var(--dl-bg-tinted)", color: "var(--dl-accent-dark)" } : { backgroundColor: "rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.7)" }}>
                            {tag}
                          </span>
                        ))}
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-mono font-semibold px-3 py-1 rounded-lg" style={idx === 0 ? { color: "var(--dl-accent-dark)", backgroundColor: "var(--dl-bg-tinted)" } : { color: "#ffb1c6", backgroundColor: "rgba(255,255,255,0.1)" }}>
                          {es.version}
                        </span>
                        <EnvDots exposures={es.exposures ?? []} muted={idx !== 0} />
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            {/* Regular event cards */}
            <div className="grid grid-cols-12 gap-6 mb-12">
              {eventRest.map((es, index) => (
                <Link key={es.id} href={`/catalogue/events/${es.id}`} className="col-span-4 group" style={{ animation: `fade-in-up 0.4s ease-out ${index * 0.06}s both` }}>
                  <div className="rounded-3xl p-6 shadow-sm h-full hover:shadow-lg transition-all duration-300" style={{ backgroundColor: "var(--dl-bg-elevated)" }}>
                    <div className="flex justify-between items-start mb-4">
                      <div className="p-3 rounded-2xl" style={{ backgroundColor: "var(--dl-bg-tinted-hover)" }}>
                        <span className="material-symbols-outlined text-2xl" style={{ color: "var(--dl-accent)" }}>
                          electric_bolt
                        </span>
                      </div>
                      <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${STATUS_COLORS[es.status] ?? ""}`}>
                        {es.status}
                      </span>
                    </div>
                    <h3
                      className="text-lg font-black mb-2"
                      style={{ fontFamily: "var(--font-manrope), Manrope, sans-serif", color: "var(--dl-text)" }}
                    >
                      {es.name}
                    </h3>
                    <p className="text-xs font-medium leading-relaxed mb-3" style={{ color: "var(--dl-text-secondary)" }}>
                      {es.description}
                    </p>
                    <div className="flex items-center gap-1.5 mb-3 flex-wrap">
                      {es.eventTypes.map((et) => (
                        <span key={et.id} className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-lg" style={{ backgroundColor: "var(--dl-bg-tinted)", color: "var(--dl-accent-dark)" }}>
                          {et.eventName}
                        </span>
                      ))}
                    </div>
                    <div className="flex items-center justify-between mt-auto">
                      <span className="text-xs font-mono px-2.5 py-1 rounded-lg" style={{ color: "var(--dl-accent-dark)", backgroundColor: "var(--dl-bg-tinted)" }}>
                        {es.version}
                      </span>
                      <div className="flex items-center gap-3">
                        <EnvDots exposures={es.exposures ?? []} />
                        <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${STATUS_COLORS[es.status] ?? ""}`}>
                          {es.status}
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </>
        )
      )}

      {/* Promo CTA banner */}
      <div className="relative bg-gradient-to-br from-[#b5005b] to-[#e20074] rounded-3xl p-10 overflow-hidden">
        <div className="relative z-10">
          <p className="text-xs font-bold text-white/70 uppercase tracking-widest mb-2">
            Missing a Spec?
          </p>
          <h2
            className="text-3xl font-black text-white mb-3"
            style={{ fontFamily: "var(--font-manrope), Manrope, sans-serif" }}
          >
            Missing a Specification?
          </h2>
          <p className="text-white/70 font-medium max-w-lg mb-6">
            Can&apos;t find what you&apos;re looking for? Register a new API specification and
            make it discoverable to the whole organisation.
          </p>
          <button
            onClick={() => setRegisterOpen(true)}
            className="px-6 py-3 rounded-xl font-bold text-sm hover:scale-[1.02] transition-transform shadow-lg"
            style={{ backgroundColor: "var(--dl-bg-elevated)", color: "var(--dl-accent-dark)" }}
          >
            Register Specification
          </button>
        </div>
        {/* Glassmorphic code decoration */}
        <div className="absolute right-8 top-1/2 -translate-y-1/2 bg-white/10 backdrop-blur-sm rounded-2xl p-4 font-mono text-xs text-white/70 hidden xl:block border border-white/20">
          <div className="flex gap-1.5 mb-3">
            <span className="h-2.5 w-2.5 rounded-full bg-white/30" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/30" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/30" />
          </div>
          <div className="space-y-1 text-[11px]">
            <p><span className="text-[#ffb1c6]">openapi</span><span className="text-white">: 3.0.0</span></p>
            <p><span className="text-[#ffb1c6]">info</span><span className="text-white">:</span></p>
            <p><span className="text-white/50">{"  "}title</span><span className="text-white">: My API</span></p>
            <p><span className="text-white/50">{"  "}version</span><span className="text-white">: v1.0.0</span></p>
          </div>
        </div>
      </div>
    </main>
  );
}
