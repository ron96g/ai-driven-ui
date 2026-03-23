"use client";

import { useState, useRef, useEffect } from "react";
import { useEnvironment } from "@/lib/environment-context";

const STATUS_ICON: Record<string, string> = {
  ONLINE: "check_circle",
  DEGRADED: "warning",
  OFFLINE: "cancel",
};

export default function EnvironmentSelector() {
  const { environments, current, select } = useEnvironment();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  if (!current) return null;

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 px-3 py-1.5 rounded-xl transition-all hover:scale-[1.02] active:scale-[0.98]"
        style={{ backgroundColor: "var(--dl-bg-tinted)", border: "1px solid var(--dl-border-subtle)" }}
        aria-label="Switch environment"
      >
        <span
          className="h-2.5 w-2.5 rounded-full flex-shrink-0"
          style={{ backgroundColor: current.color }}
        />
        <span
          className="text-sm font-bold tracking-tight"
          style={{ fontFamily: "var(--font-manrope), Manrope, sans-serif", color: "var(--dl-text)" }}
        >
          {current.name}
        </span>
        <span
          className="material-symbols-outlined text-[16px] transition-transform"
          style={{
            color: "var(--dl-text-tertiary)",
            transform: open ? "rotate(180deg)" : "rotate(0deg)",
          }}
        >
          expand_more
        </span>
      </button>

      {open && (
        <div
          className="absolute top-full mt-2 left-0 w-64 rounded-2xl shadow-xl overflow-hidden z-50"
          style={{ backgroundColor: "var(--dl-bg-elevated)", border: "1px solid var(--dl-border-subtle)" }}
        >
          <div className="px-4 py-2.5" style={{ borderBottom: "1px solid var(--dl-bg-tinted)" }}>
            <p
              className="text-[10px] font-black uppercase tracking-widest"
              style={{ color: "var(--dl-text-secondary)" }}
            >
              Environment
            </p>
          </div>
          {environments.map((env) => {
            const isActive = env.id === current.id;
            return (
              <button
                key={env.id}
                onClick={() => { select(env.id); setOpen(false); }}
                className="w-full flex items-center gap-3 px-4 py-3 transition-colors text-left"
                style={{
                  backgroundColor: isActive ? "var(--dl-bg-tinted)" : "transparent",
                  borderBottom: "1px solid var(--dl-bg-tinted)",
                }}
                onMouseEnter={(e) => { if (!isActive) e.currentTarget.style.backgroundColor = "var(--dl-bg-tinted)"; }}
                onMouseLeave={(e) => { if (!isActive) e.currentTarget.style.backgroundColor = "transparent"; }}
              >
                <span
                  className="h-3 w-3 rounded-full flex-shrink-0"
                  style={{ backgroundColor: env.color }}
                />
                <div className="flex-1 min-w-0">
                  <p
                    className="text-sm font-semibold"
                    style={{ color: isActive ? "var(--dl-accent)" : "var(--dl-text)" }}
                  >
                    {env.name}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <span
                    className="material-symbols-outlined text-[14px]"
                    style={{
                      color: env.status === "ONLINE"
                        ? "var(--dl-success)"
                        : env.status === "DEGRADED"
                        ? "var(--dl-warning)"
                        : "var(--dl-error)",
                    }}
                  >
                    {STATUS_ICON[env.status]}
                  </span>
                  <span
                    className="text-[10px] font-semibold uppercase"
                    style={{
                      color: env.status === "ONLINE"
                        ? "var(--dl-success)"
                        : env.status === "DEGRADED"
                        ? "var(--dl-warning)"
                        : "var(--dl-error)",
                    }}
                  >
                    {env.status.toLowerCase()}
                  </span>
                </div>
                {isActive && (
                  <span
                    className="material-symbols-outlined text-[16px]"
                    style={{ color: "var(--dl-accent)" }}
                  >
                    check
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
