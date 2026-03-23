"use client";

import { use, useState } from "react";
import { useQuery } from "@apollo/client/react";
import { GET_APPLICATION } from "@/graphql/queries/applications";
import Link from "next/link";
import { ErrorState } from "@/components/ui/ErrorState";
import { FeatureBadge, FeatureBadgeCompact, FeatureList } from "@/components/ui/FeatureBadge";
import type { Feature } from "@/components/ui/FeatureBadge";
import { LogsDrawer } from "@/components/applications/LogsDrawer";
import { PlannedFeatureCard } from "@/components/ui/PlannedFeatureCard";
import { toast } from "sonner";

const STATUS_COLORS: Record<string, string> = {
  HEALTHY: "text-[#006b1b] bg-[#006b1b]/10",
  WARNING: "text-amber-700 bg-amber-100",
  DOWN: "text-[#ba1a1a] bg-[#ba1a1a]/10",
};

const SUB_STATUS_COLORS: Record<string, string> = {
  ACTIVE: "text-[#006b1b] bg-[#006b1b]/10",
  PENDING: "text-amber-700 bg-amber-100",
  REVOKED: "text-[#ba1a1a] bg-[#ba1a1a]/10",
};

interface ApiSpecRef {
  id: string;
  name: string;
  version?: string;
}

interface Subscription {
  id: string;
  basePath: string;
  url: string;
  status: string;
  approvedAt: string;
  apiSpec: ApiSpecRef;
  features: Feature[];
}

interface Exposure {
  id: string;
  basePath: string;
  version: string;
  apiSpec: ApiSpecRef;
  features: Feature[];
}

interface EventSpecRef {
  id: string;
  name: string;
  version?: string;
}

interface EventSubscription {
  id: string;
  eventType: string;
  deliveryMethod: string;
  url: string;
  status: string;
  approvedAt: string;
  eventSpec: EventSpecRef;
  features: Feature[];
}

interface EventExposure {
  id: string;
  eventType: string;
  publishUrl: string;
  version: string;
  eventSpec: EventSpecRef;
  features: Feature[];
}

interface TeamMember {
  id: string;
  name: string;
  role: string;
  accessLevel: string;
}

interface Team {
  id: string;
  name: string;
  members: TeamMember[];
}

interface Application {
  id: string;
  name: string;
  description: string;
  status: string;
  category: string;
  clientId: string;
  clientSecret: string;
  tokenUrl: string;
  gatewayUrl: string;
  environmentId: string;
  environment: { id: string; name: string; color: string };
  team: Team;
  subscriptions: Subscription[];
  exposures: Exposure[];
  eventSubscriptions: EventSubscription[];
  eventExposures: EventExposure[];
  features: Feature[];
}

export default function ApplicationDetailsPage({
  params,
}: {
  params: Promise<{ appId: string }>;
}) {
  const { appId } = use(params);
  const { data, loading, error, refetch } = useQuery<{ application: Application }>(GET_APPLICATION, {
    variables: { id: appId },
  });

  const [logsOpen, setLogsOpen] = useState(false);
  const [secretVisible, setSecretVisible] = useState(false);

  if (loading) {
    return (
      <div className="animate-pulse space-y-8">
        <div className="h-10 rounded-2xl w-64" style={{ backgroundColor: "var(--dl-bg-tinted)" }} />
        <div className="h-48 rounded-3xl" style={{ backgroundColor: "var(--dl-bg-tinted)" }} />
      </div>
    );
  }

  if (error) {
    return <ErrorState message={error.message} onRetry={() => refetch()} className="mt-8" />;
  }

  const app = data?.application;
  if (!app) return <div style={{ color: "var(--dl-text-secondary)" }}>Application not found.</div>;

  const onCallMember = app.team?.members.find((m) => m.accessLevel === "ON_CALL");

  function handleCopy(text: string, label: string) {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard`);
  }

  return (
    <>
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-2 text-sm mb-8" style={{ color: "var(--dl-text-secondary)" }}>
        <Link href="/dashboard/applications" className="hover:text-[var(--dl-accent)] transition-colors">
          Applications
        </Link>
        <span className="material-symbols-outlined text-[14px]">chevron_right</span>
        <span className="font-semibold" style={{ color: "var(--dl-text)" }}>{app.name}</span>
      </nav>

      {/* App header */}
      <header className="mb-10 flex justify-between items-start">
        <div className="flex items-start gap-5">
          <div className="p-4 rounded-2xl" style={{ backgroundColor: "var(--dl-bg-tinted-hover)" }}>
            <span className="material-symbols-outlined text-4xl" style={{ color: "var(--dl-accent)" }}>deployed_code</span>
          </div>
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1
                className="text-3xl font-black tracking-tighter"
                style={{ fontFamily: "var(--font-manrope), Manrope, sans-serif", color: "var(--dl-text)" }}
              >
                {app.name}
              </h1>
              <span
                className={`text-xs font-bold px-3 py-1 rounded-full ${STATUS_COLORS[app.status] ?? ""}`}
                style={!STATUS_COLORS[app.status] ? { color: "var(--dl-text-secondary)", backgroundColor: "var(--dl-bg-tinted-deep)" } : undefined}
              >
                {app.status}
              </span>
            </div>
            <p className="font-medium mb-2 max-w-xl" style={{ color: "var(--dl-text-secondary)" }}>{app.description}</p>
            <div className="flex items-center gap-3">
              <p className="text-xs" style={{ color: "var(--dl-text-secondary)", opacity: 0.7 }}>
                Category: {app.category}
              </p>
              {app.environment && (
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full flex-shrink-0" style={{ backgroundColor: app.environment.color }} />
                  <span className="text-xs font-bold uppercase tracking-wider" style={{ color: app.environment.color }}>
                    {app.environment.name}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setLogsOpen(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold hover:bg-[var(--dl-bg-tinted)] transition-colors"
            style={{ border: "1px solid var(--dl-border)", color: "var(--dl-accent-dark)" }}
          >
            <span className="material-symbols-outlined text-[16px]">article</span>
            View Logs
          </button>
        </div>
      </header>

      {/* 3-column grid */}
      <div className="grid grid-cols-3 gap-8">
        {/* Col-span-2: credentials + subscriptions + exposures */}
        <div className="col-span-2 space-y-6">
          {/* OAuth / API Credentials */}
          <div className="rounded-3xl p-6 shadow-sm" style={{ backgroundColor: "var(--dl-bg-elevated)" }}>
            <div className="flex items-center justify-between mb-5">
              <h2
                className="font-black text-base"
                style={{ fontFamily: "var(--font-manrope), Manrope, sans-serif", color: "var(--dl-text)" }}
              >
                API Credentials
              </h2>
              <span className="material-symbols-outlined text-[20px]" style={{ color: "var(--dl-accent)" }}>vpn_key</span>
            </div>
            <div className="space-y-4">
              {[
                { label: "Client ID", value: app.clientId },
                { label: "Client Secret", value: app.clientSecret, secret: true },
                { label: "Token URL", value: app.tokenUrl },
                { label: "Gateway URL", value: app.gatewayUrl },
              ].map((cred) => (
                <div key={cred.label} className="flex items-center gap-3 p-3 rounded-xl" style={{ backgroundColor: "var(--dl-bg-tinted)" }}>
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-wider mb-0.5" style={{ color: "var(--dl-text-secondary)" }}>
                      {cred.label}
                    </p>
                    <p className="text-sm font-mono font-semibold truncate" style={{ color: "var(--dl-text)" }}>
                      {cred.secret && !secretVisible ? "••••••••••••••••" : cred.value}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    {cred.secret && (
                      <button
                        onClick={() => setSecretVisible(!secretVisible)}
                        className="p-1.5 rounded-lg hover:bg-[var(--dl-bg-tinted-hover)] transition-colors"
                        title={secretVisible ? "Hide secret" : "Show secret"}
                      >
                        <span className="material-symbols-outlined text-[16px]" style={{ color: "var(--dl-text-secondary)" }}>
                          {secretVisible ? "visibility_off" : "visibility"}
                        </span>
                      </button>
                    )}
                    <button
                      onClick={() => handleCopy(cred.value, cred.label)}
                      className="p-1.5 rounded-lg hover:bg-[var(--dl-bg-tinted-hover)] transition-colors"
                      title="Copy to clipboard"
                    >
                      <span className="material-symbols-outlined text-[16px]" style={{ color: "var(--dl-text-secondary)" }}>
                        content_copy
                      </span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* API Subscriptions */}
          <div className="rounded-3xl overflow-hidden shadow-sm" style={{ backgroundColor: "var(--dl-bg-elevated)" }}>
            <div className="px-6 py-5 flex items-center justify-between" style={{ borderBottom: "1px solid var(--dl-bg-tinted-hover)" }}>
              <h2
                className="font-black text-base"
                style={{ fontFamily: "var(--font-manrope), Manrope, sans-serif", color: "var(--dl-text)" }}
              >
                Subscriptions
              </h2>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full" style={{ backgroundColor: "var(--dl-bg-tinted-hover)", color: "var(--dl-accent-dark)" }}>
                {app.subscriptions?.length ?? 0}
              </span>
            </div>
            {(!app.subscriptions || app.subscriptions.length === 0) ? (
              <div className="px-6 py-8 text-center">
                <span className="material-symbols-outlined text-[36px] mb-2 block" style={{ color: "var(--dl-border)" }}>link_off</span>
                <p className="text-sm" style={{ color: "var(--dl-text-secondary)" }}>No API subscriptions yet.</p>
              </div>
            ) : (
              <table className="w-full text-sm">
                <thead>
                   <tr style={{ borderBottom: "1px solid var(--dl-bg-tinted-hover)" }}>
                     <th className="text-left px-6 py-3 text-xs font-bold uppercase tracking-widest" style={{ color: "var(--dl-text-secondary)" }}>API</th>
                     <th className="text-left px-6 py-3 text-xs font-bold uppercase tracking-widest" style={{ color: "var(--dl-text-secondary)" }}>Base Path</th>
                     <th className="text-left px-6 py-3 text-xs font-bold uppercase tracking-widest" style={{ color: "var(--dl-text-secondary)" }}>Status</th>
                     <th className="text-left px-6 py-3 text-xs font-bold uppercase tracking-widest" style={{ color: "var(--dl-text-secondary)" }}>Features</th>
                   </tr>
                 </thead>
                 <tbody>
                   {app.subscriptions.map((sub, idx) => (
                     <tr
                       key={sub.id}
                       className="hover:bg-[var(--dl-bg)] transition-colors"
                       style={idx < app.subscriptions.length - 1 ? { borderBottom: "1px solid var(--dl-bg-tinted-hover)" } : undefined}
                     >
                       <td className="px-6 py-3">
                         <Link href={`/catalogue/${sub.apiSpec.id}`} className="font-semibold text-sm hover:underline" style={{ color: "var(--dl-accent-dark)" }}>
                           {sub.apiSpec.name}
                         </Link>
                         {sub.apiSpec.version && (
                           <span className="ml-2 text-xs font-mono px-1.5 py-0.5 rounded" style={{ backgroundColor: "var(--dl-bg-tinted)", color: "var(--dl-text-secondary)" }}>
                             {sub.apiSpec.version}
                           </span>
                         )}
                       </td>
                       <td className="px-6 py-3 font-mono text-xs" style={{ color: "var(--dl-text)" }}>{sub.basePath}</td>
                       <td className="px-6 py-3">
                         <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${SUB_STATUS_COLORS[sub.status] ?? ""}`}>
                           {sub.status}
                         </span>
                       </td>
                       <td className="px-6 py-3">
                         <FeatureBadgeCompact features={sub.features ?? []} />
                       </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* API Exposures */}
          <div className="rounded-3xl overflow-hidden shadow-sm" style={{ backgroundColor: "var(--dl-bg-elevated)" }}>
            <div className="px-6 py-5 flex items-center justify-between" style={{ borderBottom: "1px solid var(--dl-bg-tinted-hover)" }}>
              <h2
                className="font-black text-base"
                style={{ fontFamily: "var(--font-manrope), Manrope, sans-serif", color: "var(--dl-text)" }}
              >
                Exposures
              </h2>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full" style={{ backgroundColor: "var(--dl-bg-tinted-hover)", color: "var(--dl-accent-dark)" }}>
                {app.exposures?.length ?? 0}
              </span>
            </div>
            {(!app.exposures || app.exposures.length === 0) ? (
              <div className="px-6 py-8 text-center">
                <span className="material-symbols-outlined text-[36px] mb-2 block" style={{ color: "var(--dl-border)" }}>public_off</span>
                <p className="text-sm" style={{ color: "var(--dl-text-secondary)" }}>No API exposures yet.</p>
              </div>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr style={{ borderBottom: "1px solid var(--dl-bg-tinted-hover)" }}>
                     <th className="text-left px-6 py-3 text-xs font-bold uppercase tracking-widest" style={{ color: "var(--dl-text-secondary)" }}>API</th>
                     <th className="text-left px-6 py-3 text-xs font-bold uppercase tracking-widest" style={{ color: "var(--dl-text-secondary)" }}>Base Path</th>
                     <th className="text-left px-6 py-3 text-xs font-bold uppercase tracking-widest" style={{ color: "var(--dl-text-secondary)" }}>Version</th>
                     <th className="text-left px-6 py-3 text-xs font-bold uppercase tracking-widest" style={{ color: "var(--dl-text-secondary)" }}>Features</th>
                   </tr>
                </thead>
                <tbody>
                  {app.exposures.map((exp, idx) => (
                    <tr
                      key={exp.id}
                      className="hover:bg-[var(--dl-bg)] transition-colors"
                      style={idx < app.exposures.length - 1 ? { borderBottom: "1px solid var(--dl-bg-tinted-hover)" } : undefined}
                    >
                      <td className="px-6 py-3">
                        <Link href={`/catalogue/${exp.apiSpec.id}`} className="font-semibold text-sm hover:underline" style={{ color: "var(--dl-accent-dark)" }}>
                          {exp.apiSpec.name}
                        </Link>
                      </td>
                      <td className="px-6 py-3 font-mono text-xs" style={{ color: "var(--dl-text)" }}>{exp.basePath}</td>
                       <td className="px-6 py-3">
                         <span className="text-xs font-mono font-semibold px-2.5 py-1 rounded-lg" style={{ backgroundColor: "var(--dl-bg-tinted)", color: "var(--dl-accent-dark)" }}>
                           {exp.version}
                         </span>
                       </td>
                       <td className="px-6 py-3">
                         <FeatureBadgeCompact features={exp.features ?? []} />
                       </td>
                     </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Event Subscriptions */}
          <div className="rounded-3xl overflow-hidden shadow-sm" style={{ backgroundColor: "var(--dl-bg-elevated)" }}>
            <div className="px-6 py-5 flex items-center justify-between" style={{ borderBottom: "1px solid var(--dl-bg-tinted-hover)" }}>
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px]" style={{ color: "var(--dl-accent)" }}>electric_bolt</span>
                <h2
                  className="font-black text-base"
                  style={{ fontFamily: "var(--font-manrope), Manrope, sans-serif", color: "var(--dl-text)" }}
                >
                  Event Subscriptions
                </h2>
              </div>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full" style={{ backgroundColor: "var(--dl-bg-tinted-hover)", color: "var(--dl-accent-dark)" }}>
                {app.eventSubscriptions?.length ?? 0}
              </span>
            </div>
            {(!app.eventSubscriptions || app.eventSubscriptions.length === 0) ? (
              <div className="px-6 py-8 text-center">
                <span className="material-symbols-outlined text-[36px] mb-2 block" style={{ color: "var(--dl-border)" }}>notifications_off</span>
                <p className="text-sm" style={{ color: "var(--dl-text-secondary)" }}>No event subscriptions yet.</p>
              </div>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr style={{ borderBottom: "1px solid var(--dl-bg-tinted-hover)" }}>
                    <th className="text-left px-6 py-3 text-xs font-bold uppercase tracking-widest" style={{ color: "var(--dl-text-secondary)" }}>Event</th>
                    <th className="text-left px-6 py-3 text-xs font-bold uppercase tracking-widest" style={{ color: "var(--dl-text-secondary)" }}>Event Type</th>
                    <th className="text-left px-6 py-3 text-xs font-bold uppercase tracking-widest" style={{ color: "var(--dl-text-secondary)" }}>Delivery</th>
                    <th className="text-left px-6 py-3 text-xs font-bold uppercase tracking-widest" style={{ color: "var(--dl-text-secondary)" }}>Status</th>
                    <th className="text-left px-6 py-3 text-xs font-bold uppercase tracking-widest" style={{ color: "var(--dl-text-secondary)" }}>Features</th>
                  </tr>
                </thead>
                <tbody>
                  {app.eventSubscriptions.map((esub, idx) => (
                    <tr
                      key={esub.id}
                      className="hover:bg-[var(--dl-bg)] transition-colors"
                      style={idx < app.eventSubscriptions.length - 1 ? { borderBottom: "1px solid var(--dl-bg-tinted-hover)" } : undefined}
                    >
                      <td className="px-6 py-3">
                        <Link href={`/catalogue/events/${esub.eventSpec.id}`} className="font-semibold text-sm hover:underline" style={{ color: "var(--dl-accent-dark)" }}>
                          {esub.eventSpec.name}
                        </Link>
                        {esub.eventSpec.version && (
                          <span className="ml-2 text-xs font-mono px-1.5 py-0.5 rounded" style={{ backgroundColor: "var(--dl-bg-tinted)", color: "var(--dl-text-secondary)" }}>
                            {esub.eventSpec.version}
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-3 font-mono text-xs" style={{ color: "var(--dl-text)" }}>{esub.eventType}</td>
                      <td className="px-6 py-3">
                        <span
                          className="text-xs font-bold px-2.5 py-1 rounded-full"
                          style={{
                            backgroundColor: esub.deliveryMethod === "SSE" ? "rgba(59, 130, 246, 0.1)" : "rgba(168, 85, 247, 0.1)",
                            color: esub.deliveryMethod === "SSE" ? "#3b82f6" : "#a855f7",
                          }}
                        >
                          {esub.deliveryMethod}
                        </span>
                      </td>
                      <td className="px-6 py-3">
                        <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${SUB_STATUS_COLORS[esub.status] ?? ""}`}>
                          {esub.status}
                        </span>
                      </td>
                      <td className="px-6 py-3">
                        <FeatureBadgeCompact features={esub.features ?? []} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Event Exposures */}
          <div className="rounded-3xl overflow-hidden shadow-sm" style={{ backgroundColor: "var(--dl-bg-elevated)" }}>
            <div className="px-6 py-5 flex items-center justify-between" style={{ borderBottom: "1px solid var(--dl-bg-tinted-hover)" }}>
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px]" style={{ color: "var(--dl-accent)" }}>sensors</span>
                <h2
                  className="font-black text-base"
                  style={{ fontFamily: "var(--font-manrope), Manrope, sans-serif", color: "var(--dl-text)" }}
                >
                  Event Exposures
                </h2>
              </div>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full" style={{ backgroundColor: "var(--dl-bg-tinted-hover)", color: "var(--dl-accent-dark)" }}>
                {app.eventExposures?.length ?? 0}
              </span>
            </div>
            {(!app.eventExposures || app.eventExposures.length === 0) ? (
              <div className="px-6 py-8 text-center">
                <span className="material-symbols-outlined text-[36px] mb-2 block" style={{ color: "var(--dl-border)" }}>sensors_off</span>
                <p className="text-sm" style={{ color: "var(--dl-text-secondary)" }}>No event exposures yet.</p>
              </div>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr style={{ borderBottom: "1px solid var(--dl-bg-tinted-hover)" }}>
                    <th className="text-left px-6 py-3 text-xs font-bold uppercase tracking-widest" style={{ color: "var(--dl-text-secondary)" }}>Event</th>
                    <th className="text-left px-6 py-3 text-xs font-bold uppercase tracking-widest" style={{ color: "var(--dl-text-secondary)" }}>Event Type</th>
                    <th className="text-left px-6 py-3 text-xs font-bold uppercase tracking-widest" style={{ color: "var(--dl-text-secondary)" }}>Publish URL</th>
                    <th className="text-left px-6 py-3 text-xs font-bold uppercase tracking-widest" style={{ color: "var(--dl-text-secondary)" }}>Version</th>
                    <th className="text-left px-6 py-3 text-xs font-bold uppercase tracking-widest" style={{ color: "var(--dl-text-secondary)" }}>Features</th>
                  </tr>
                </thead>
                <tbody>
                  {app.eventExposures.map((eexp, idx) => (
                    <tr
                      key={eexp.id}
                      className="hover:bg-[var(--dl-bg)] transition-colors"
                      style={idx < app.eventExposures.length - 1 ? { borderBottom: "1px solid var(--dl-bg-tinted-hover)" } : undefined}
                    >
                      <td className="px-6 py-3">
                        <Link href={`/catalogue/events/${eexp.eventSpec.id}`} className="font-semibold text-sm hover:underline" style={{ color: "var(--dl-accent-dark)" }}>
                          {eexp.eventSpec.name}
                        </Link>
                      </td>
                      <td className="px-6 py-3 font-mono text-xs" style={{ color: "var(--dl-text)" }}>{eexp.eventType}</td>
                      <td className="px-6 py-3 font-mono text-xs" style={{ color: "var(--dl-text)" }}>
                        <span className="truncate block max-w-[200px]" title={eexp.publishUrl}>{eexp.publishUrl}</span>
                      </td>
                      <td className="px-6 py-3">
                        <span className="text-xs font-mono font-semibold px-2.5 py-1 rounded-lg" style={{ backgroundColor: "var(--dl-bg-tinted)", color: "var(--dl-accent-dark)" }}>
                          {eexp.version}
                        </span>
                      </td>
                      <td className="px-6 py-3">
                        <FeatureBadgeCompact features={eexp.features ?? []} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Col-span-1: sidebar cards */}
        <div className="space-y-6">
          {/* Technical Specs */}
          <PlannedFeatureCard
            title="Technical Specs"
            description="Track language, infrastructure, database & repository info for this application."
            icon="engineering"
          />

          {/* Service Ownership */}
          <div className="rounded-3xl p-6 shadow-sm" style={{ backgroundColor: "var(--dl-bg-elevated)" }}>
            <h3
              className="font-black text-sm mb-4"
              style={{ fontFamily: "var(--font-manrope), Manrope, sans-serif", color: "var(--dl-text)" }}
            >
              Service Ownership
            </h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3 p-3 rounded-xl" style={{ backgroundColor: "var(--dl-bg-tinted)" }}>
                <span className="material-symbols-outlined text-[18px]" style={{ color: "var(--dl-accent-dark)" }}>group</span>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider" style={{ color: "var(--dl-text-secondary)" }}>Team</p>
                  <Link href={`/dashboard/teams/${app.team?.id}`}>
                    <p className="text-sm font-semibold hover:underline cursor-pointer" style={{ color: "var(--dl-accent-dark)" }}>
                      {app.team?.name}
                    </p>
                  </Link>
                </div>
              </div>
              {onCallMember && (
                <div className="flex items-center gap-3 p-3 rounded-xl" style={{ backgroundColor: "var(--dl-bg-tinted)" }}>
                  <div className="h-8 w-8 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0" style={{ background: "linear-gradient(to bottom right, var(--dl-accent-dark), var(--dl-accent))" }}>
                    {onCallMember.name.split(" ").map((n) => n[0]).join("")}
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider" style={{ color: "var(--dl-text-secondary)" }}>On-Call</p>
                    <p className="text-sm font-semibold" style={{ color: "var(--dl-text)" }}>{onCallMember.name}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Features */}
          <div className="rounded-3xl p-6 shadow-sm" style={{ backgroundColor: "var(--dl-bg-elevated)" }}>
            <div className="flex items-center justify-between mb-4">
              <h3
                className="font-black text-sm"
                style={{ fontFamily: "var(--font-manrope), Manrope, sans-serif", color: "var(--dl-text)" }}
              >
                Features
              </h3>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full" style={{ backgroundColor: "var(--dl-bg-tinted-hover)", color: "var(--dl-accent-dark)" }}>
                {app.features?.filter((f) => f.enabled).length ?? 0}/{app.features?.length ?? 0}
              </span>
            </div>
            <FeatureList features={app.features ?? []} grouped />
          </div>

          {/* Quick Actions */}
          <PlannedFeatureCard
            title="Quick Actions"
            description="One-click access to API docs, Grafana dashboards, issue tracker & uptime monitoring."
            icon="bolt"
          />
        </div>
      </div>

      {/* Logs drawer */}
      <LogsDrawer open={logsOpen} onClose={() => setLogsOpen(false)} appName={app.name} />
    </>
  );
}
