"use client";

import { toast } from "sonner";

interface PlannedFeatureCardProps {
  title: string;
  description: string;
  icon: string;
  className?: string;
}

export function PlannedFeatureCard({ title, description, icon, className = "" }: PlannedFeatureCardProps) {
  function handleInterest() {
    toast.success(`Thanks! We've noted your interest in ${title}.`);
  }

  return (
    <div
      className={`rounded-3xl p-6 shadow-sm border-2 border-dashed ${className}`}
      style={{ backgroundColor: "var(--dl-bg-elevated)", borderColor: "var(--dl-border)", opacity: 0.85 }}
    >
      <div className="flex items-center justify-between mb-4">
        <h3
          className="font-black text-sm"
          style={{ fontFamily: "var(--font-manrope), Manrope, sans-serif", color: "var(--dl-text)" }}
        >
          {title}
        </h3>
        <span
          className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full"
          style={{ backgroundColor: "var(--dl-bg-tinted-hover)", color: "var(--dl-text-secondary)" }}
        >
          Planned
        </span>
      </div>

      <div className="flex flex-col items-center text-center py-3">
        <div
          className="p-3 rounded-2xl mb-3"
          style={{ backgroundColor: "var(--dl-bg-tinted)" }}
        >
          <span
            className="material-symbols-outlined text-[28px]"
            style={{ color: "var(--dl-text-secondary)", opacity: 0.6 }}
          >
            {icon}
          </span>
        </div>
        <p className="text-xs leading-relaxed mb-4" style={{ color: "var(--dl-text-secondary)" }}>
          {description}
        </p>
        <button
          onClick={handleInterest}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold border transition-all hover:scale-[1.02] hover:bg-[var(--dl-bg-tinted)]"
          style={{ borderColor: "var(--dl-border)", color: "var(--dl-accent-dark)" }}
        >
          <span className="material-symbols-outlined text-[14px]">thumb_up</span>
          I&apos;m interested
        </button>
      </div>
    </div>
  );
}
