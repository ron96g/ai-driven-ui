"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useQuery } from "@apollo/client/react";
import { GET_APPROVALS } from "@/graphql/queries/approvals";
import { useEnvironment } from "@/lib/environment-context";

interface Approval {
  id: string;
  status: string;
}

export default function SideNavBar() {
  const pathname = usePathname();
  const { current, selectedId } = useEnvironment();

  const { data } = useQuery<{ approvals: Approval[] }>(GET_APPROVALS, {
    variables: { environmentId: selectedId },
    pollInterval: 30000, // refresh every 30s
  });

  const pendingCount = (data?.approvals ?? []).filter((a) =>
    ["IN_REVIEW", "PENDING", "URGENT_REVIEW"].includes(a.status)
  ).length;

  const navItems = [
    { href: "/dashboard/teams", label: "Teams", icon: "group", badge: null },
    { href: "/dashboard/applications", label: "Applications", icon: "layers", badge: null },
    { href: "/dashboard/approvals", label: "Approvals", icon: "fact_check", badge: pendingCount > 0 ? pendingCount : null },
  ];

  return (
    <aside
      className="h-screen w-64 pt-4 fixed left-0 top-16 flex flex-col gap-2 z-40"
      style={{ backgroundColor: "var(--dl-bg-tinted)" }}
    >
      <div className="px-8 py-6">
        <h2
          className="font-extrabold text-xl tracking-tight"
          style={{ fontFamily: "var(--font-manrope), Manrope, sans-serif", color: "var(--dl-text)" }}
        >
          Dashboard
        </h2>
        <p
          className="text-xs font-medium uppercase tracking-widest mt-1"
          style={{ color: "var(--dl-text-secondary)", opacity: 0.7 }}
        >
          Technical Operations
        </p>
      </div>
      <nav className="flex flex-col gap-1">
        {navItems.map(({ href, label, icon, badge }) => {
          const isActive = pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={`ml-4 pl-4 py-3 flex items-center gap-3 font-medium text-sm transition-all active:scale-[0.98] ${
                isActive
                  ? "rounded-l-full shadow-sm"
                  : "hover:translate-x-1"
              }`}
              style={
                isActive
                  ? { backgroundColor: "var(--dl-bg-elevated)", color: "var(--dl-accent)" }
                  : { color: "var(--dl-text-secondary)" }
              }
              onMouseEnter={(e) => {
                if (!isActive) (e.currentTarget as HTMLElement).style.color = "var(--dl-accent)";
              }}
              onMouseLeave={(e) => {
                if (!isActive) (e.currentTarget as HTMLElement).style.color = "var(--dl-text-secondary)";
              }}
            >
              <span
                className="material-symbols-outlined text-[20px]"
                style={
                  isActive
                    ? { fontVariationSettings: "'FILL' 1" }
                    : undefined
                }
              >
                {icon}
              </span>
              <span className="flex-1">{label}</span>
              {badge !== null && (
                <span
                  className="mr-4 h-5 min-w-5 px-1 text-white text-[10px] font-black rounded-full flex items-center justify-center"
                  style={{ backgroundColor: "var(--dl-accent)" }}
                >
                  {badge > 99 ? "99+" : badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Environment status at bottom */}
      <div
        className="mt-auto mb-8 mx-4 p-4 rounded-2xl"
        style={{ backgroundColor: "var(--dl-bg-elevated)", opacity: 0.8 }}
      >
        {current && (
          <>
            <div className="flex items-center gap-2 mb-1">
              <span
                className="h-2 w-2 rounded-full animate-pulse"
                style={{
                  backgroundColor: current.status === "ONLINE"
                    ? "var(--dl-success)"
                    : current.status === "DEGRADED"
                    ? "var(--dl-warning)"
                    : "var(--dl-error)",
                }}
              />
              <span
                className="text-xs font-semibold"
                style={{
                  color: current.status === "ONLINE"
                    ? "var(--dl-success)"
                    : current.status === "DEGRADED"
                    ? "var(--dl-warning)"
                    : "var(--dl-error)",
                }}
              >
                {current.name} — {current.status === "ONLINE" ? "Operational" : current.status === "DEGRADED" ? "Degraded" : "Offline"}
              </span>
            </div>
            <p className="text-[10px]" style={{ color: "var(--dl-text-secondary)", opacity: 0.6 }}>Last checked 2m ago</p>
          </>
        )}
      </div>
    </aside>
  );
}
