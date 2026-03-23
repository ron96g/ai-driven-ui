"use client";

/**
 * Feature badge/chip component for rendering FeatureType flags.
 *
 * Usage:
 *   <FeatureBadge feature={{ type: "RATE_LIMITING", enabled: true, config: { maxRpm: 1000 }, description: "..." }} />
 *   <FeatureBadgeCompact features={[...]} />   // compact dots for list views
 */

export interface Feature {
  type: string;
  enabled: boolean;
  config?: Record<string, unknown> | null;
  description?: string | null;
}

interface FeatureMeta {
  label: string;
  icon: string;
  color: string;        // tailwind-safe hex for dot/badge
  bgClass: string;      // background tint
  textClass: string;    // text color
  scope: "app" | "route"; // app = application-wide, route = subscription/exposure level
}

const FEATURE_META: Record<string, FeatureMeta> = {
  EXTERNAL_AUTH:   { label: "External Auth",    icon: "shield_person",    color: "#3b82f6", bgClass: "bg-blue-100",    textClass: "text-blue-700",    scope: "app" },
  BASIC_AUTH:      { label: "Basic Auth",       icon: "lock",             color: "#6366f1", bgClass: "bg-indigo-100",  textClass: "text-indigo-700",  scope: "route" },
  RATE_LIMITING:   { label: "Rate Limiting",    icon: "speed",            color: "#f59e0b", bgClass: "bg-amber-100",   textClass: "text-amber-700",   scope: "route" },
  MTLS:            { label: "mTLS",             icon: "vpn_lock",         color: "#10b981", bgClass: "bg-emerald-100", textClass: "text-emerald-700", scope: "route" },
  CACHING:         { label: "Caching",          icon: "cached",           color: "#06b6d4", bgClass: "bg-cyan-100",    textClass: "text-cyan-700",    scope: "route" },
  CORS:            { label: "CORS",             icon: "public",           color: "#8b5cf6", bgClass: "bg-violet-100",  textClass: "text-violet-700",  scope: "route" },
  IP_WHITELISTING: { label: "IP Whitelist",     icon: "filter_alt",       color: "#ef4444", bgClass: "bg-red-100",     textClass: "text-red-700",     scope: "route" },
  RETRY_POLICY:    { label: "Retry Policy",     icon: "replay",           color: "#f97316", bgClass: "bg-orange-100",  textClass: "text-orange-700",  scope: "route" },
  CIRCUIT_BREAKER: { label: "Circuit Breaker",  icon: "electric_bolt",    color: "#ec4899", bgClass: "bg-pink-100",    textClass: "text-pink-700",    scope: "app" },
  REQUEST_LOGGING: { label: "Request Logging",  icon: "description",      color: "#64748b", bgClass: "bg-slate-100",   textClass: "text-slate-700",   scope: "route" },
};

const DEFAULT_META: FeatureMeta = {
  label: "Unknown",
  icon: "extension",
  color: "#9ca3af",
  bgClass: "bg-gray-100",
  textClass: "text-gray-600",
  scope: "route",
};

function getMeta(type: string): FeatureMeta {
  return FEATURE_META[type] ?? DEFAULT_META;
}

// ── Full badge (for detail views) ────────────────────────────────────

interface FeatureBadgeProps {
  feature: Feature;
  /** Show config tooltip on hover. Default: true */
  showTooltip?: boolean;
  className?: string;
}

export function FeatureBadge({ feature, className = "" }: FeatureBadgeProps) {
  const meta = getMeta(feature.type);
  const disabled = !feature.enabled;

  return (
    <div
      className={`group relative inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-opacity ${
        disabled ? "opacity-50" : ""
      } ${meta.bgClass} ${meta.textClass} ${className}`}
    >
      <span className="material-symbols-outlined text-[14px]">{meta.icon}</span>
      <span>{meta.label}</span>
      {disabled && (
        <span className="text-[10px] font-bold uppercase tracking-wider opacity-70 ml-0.5">Off</span>
      )}
      {/* Tooltip */}
      {feature.description && (
        <div
          className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-2 rounded-xl text-xs font-medium text-white whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity z-50"
          style={{ backgroundColor: "var(--dl-text)", maxWidth: "280px", whiteSpace: "normal" }}
        >
          {feature.description}
          {feature.config && (
            <span className="block mt-1 font-mono text-[10px] opacity-70">
              {JSON.stringify(feature.config)}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

// ── Compact dots for list views ──────────────────────────────────────

interface FeatureBadgeCompactProps {
  features: Feature[];
  /** Max dots to show before "+N" overflow */
  max?: number;
  className?: string;
}

export function FeatureBadgeCompact({ features, max = 5, className = "" }: FeatureBadgeCompactProps) {
  const enabled = features.filter((f) => f.enabled);
  if (enabled.length === 0) return null;

  const visible = enabled.slice(0, max);
  const overflow = enabled.length - max;

  return (
    <div className={`flex items-center gap-1 ${className}`}>
      {visible.map((f) => {
        const meta = getMeta(f.type);
        return (
          <div
            key={f.type}
            className="group relative"
          >
            <span
              className="block h-2 w-2 rounded-full"
              style={{ backgroundColor: meta.color }}
              title={meta.label}
            />
            {/* Mini tooltip */}
            <div
              className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 px-2 py-1 rounded-lg text-[10px] font-bold text-white whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity z-50"
              style={{ backgroundColor: "var(--dl-text)" }}
            >
              {meta.label}
            </div>
          </div>
        );
      })}
      {overflow > 0 && (
        <span className="text-[10px] font-bold" style={{ color: "var(--dl-text-secondary)" }}>
          +{overflow}
        </span>
      )}
    </div>
  );
}

// ── Feature list (sidebar card) ──────────────────────────────────────

interface FeatureListProps {
  features: Feature[];
  /** When true, group features into Application-Wide vs Route-Level sections */
  grouped?: boolean;
  className?: string;
}

export function FeatureList({ features, grouped = false, className = "" }: FeatureListProps) {
  if (features.length === 0) {
    return (
      <p className="text-sm" style={{ color: "var(--dl-text-secondary)" }}>
        No features configured.
      </p>
    );
  }

  if (!grouped) {
    return (
      <div className={`flex flex-wrap gap-2 ${className}`}>
        {features.map((f) => (
          <FeatureBadge key={f.type} feature={f} />
        ))}
      </div>
    );
  }

  const appFeatures = features.filter((f) => getMeta(f.type).scope === "app");
  const routeFeatures = features.filter((f) => getMeta(f.type).scope === "route");

  return (
    <div className={`space-y-4 ${className}`}>
      {appFeatures.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="material-symbols-outlined text-[14px]" style={{ color: "var(--dl-text-secondary)" }}>shield</span>
            <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: "var(--dl-text-secondary)" }}>
              Application-Wide
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {appFeatures.map((f) => (
              <FeatureBadge key={f.type} feature={f} />
            ))}
          </div>
        </div>
      )}
      {routeFeatures.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="material-symbols-outlined text-[14px]" style={{ color: "var(--dl-text-secondary)" }}>route</span>
            <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: "var(--dl-text-secondary)" }}>
              Route-Level
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {routeFeatures.map((f) => (
              <FeatureBadge key={f.type} feature={f} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
