"use client";

import { useEffect, useRef, useState } from "react";

interface LogsDrawerProps {
  open: boolean;
  onClose: () => void;
  appName: string;
}

// Static mock log lines — realistic enough for a dev portal demo
const MOCK_LOGS = [
  { ts: "2026-03-20T12:34:01Z", level: "INFO", msg: 'Server listening on :8080' },
  { ts: "2026-03-20T12:34:02Z", level: "INFO", msg: 'Connected to PostgreSQL at db-primary.internal:5432' },
  { ts: "2026-03-20T12:34:05Z", level: "INFO", msg: 'Cache warm-up complete — 1,204 keys loaded' },
  { ts: "2026-03-20T12:35:11Z", level: "INFO", msg: 'GET /healthz 200 1ms' },
  { ts: "2026-03-20T12:35:22Z", level: "DEBUG", msg: 'Auth token validated for user uid=usr_8f9a12' },
  { ts: "2026-03-20T12:36:44Z", level: "WARN", msg: 'Slow query detected: 248ms on SELECT * FROM sessions WHERE…' },
  { ts: "2026-03-20T12:37:01Z", level: "INFO", msg: 'POST /api/v2/deploy 202 Accepted' },
  { ts: "2026-03-20T12:37:04Z", level: "INFO", msg: 'Deployment pipeline triggered — build #1084' },
  { ts: "2026-03-20T12:38:20Z", level: "ERROR", msg: 'Upstream timeout: payments-service returned 504 after 5000ms' },
  { ts: "2026-03-20T12:38:21Z", level: "WARN", msg: 'Circuit breaker OPEN for payments-service' },
  { ts: "2026-03-20T12:39:05Z", level: "INFO", msg: 'Circuit breaker CLOSED — upstream recovered' },
  { ts: "2026-03-20T12:40:00Z", level: "INFO", msg: 'Scheduled GC run: 42MB reclaimed in 12ms' },
  { ts: "2026-03-20T12:41:33Z", level: "INFO", msg: 'GET /api/v2/catalogue 200 18ms' },
  { ts: "2026-03-20T12:42:50Z", level: "DEBUG", msg: 'Feature flag fetch: payments.new_flow=true' },
  { ts: "2026-03-20T12:43:07Z", level: "INFO", msg: 'Graceful shutdown signal received — draining connections' },
];

const LEVEL_COLORS: Record<string, string> = {
  INFO: "text-[#006b1b]",
  WARN: "text-amber-500",
  ERROR: "text-[#ba1a1a]",
  DEBUG: "text-[#5b3f46]",
};

export function LogsDrawer({ open, onClose, appName }: LogsDrawerProps) {
  const drawerRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [closing, setClosing] = useState(false);

  // Manage open/close with exit animation
  useEffect(() => {
    if (open) {
      setVisible(true);
      setClosing(false);
    } else if (visible) {
      setClosing(true);
      const timer = setTimeout(() => {
        setVisible(false);
        setClosing(false);
      }, 200);
      return () => clearTimeout(timer);
    }
  }, [open, visible]);

  // Close on Escape
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape" && open) onClose();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  // Prevent body scroll while open
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  if (!visible) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm transition-opacity duration-200"
        style={{ opacity: closing ? 0 : 1 }}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer panel */}
      <div
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-label={`${appName} logs`}
        className="fixed right-0 top-0 z-50 flex h-full w-full max-w-2xl flex-col bg-[#1a0e11] shadow-2xl"
        style={{ animation: closing ? "slide-out-right 200ms ease-in forwards" : "slide-in-right 200ms ease-out" }}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-[#ffb1c6] text-[20px]">article</span>
            <div>
              <p className="text-xs font-bold text-[#ffb1c6] uppercase tracking-widest">Live Logs</p>
              <p className="text-sm font-semibold text-white">{appName}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5 text-xs text-[#6ede70]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#6ede70] animate-pulse" />
              Streaming
            </span>
            <button
              onClick={onClose}
              className="rounded-full p-1.5 text-white/60 hover:bg-white/10 hover:text-white transition-colors"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>
        </div>

        {/* Log lines */}
        <div className="flex-1 overflow-y-auto p-4 font-mono text-xs">
          {MOCK_LOGS.map((log, i) => (
            <div key={i} className="flex gap-3 py-0.5 hover:bg-white/5 px-2 rounded">
              <span className="text-white/30 flex-shrink-0 select-none">
                {log.ts.slice(11, 19)}
              </span>
              <span className={`w-12 flex-shrink-0 font-bold ${LEVEL_COLORS[log.level]}`}>
                {log.level}
              </span>
              <span className="text-white/80">{log.msg}</span>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-white/10 px-6 py-3">
          <p className="text-xs text-white/30">{MOCK_LOGS.length} lines shown (last 15 min)</p>
          <button className="flex items-center gap-1.5 text-xs text-[#ffb1c6] hover:text-white transition-colors">
            <span className="material-symbols-outlined text-[14px]">download</span>
            Download
          </button>
        </div>
      </div>
    </>
  );
}
