"use client";

import { cn } from "@/lib/utils";

interface SkeletonProps {
  className?: string;
  style?: React.CSSProperties;
}

/** Base shimmer block — uses the `.skeleton-shimmer` animation from globals.css */
export function Skeleton({ className, style }: SkeletonProps) {
  return (
    <div
      className={cn("skeleton-shimmer rounded-lg", className)}
      style={style}
      aria-hidden="true"
    />
  );
}

/* ─── Composed skeleton presets ─────────────────────────────────────────── */

/** Card skeleton matching the Teams page grid cards */
export function TeamCardSkeleton() {
  return (
    <div
      className="rounded-3xl p-8 space-y-5"
      style={{ backgroundColor: "var(--dl-bg-elevated)", border: "1px solid var(--dl-border-subtle)" }}
      aria-hidden="true"
    >
      {/* Icon + badge row */}
      <div className="flex items-center justify-between">
        <Skeleton className="h-12 w-12 rounded-2xl" />
        <Skeleton className="h-6 w-20 rounded-full" />
      </div>
      {/* Title */}
      <Skeleton className="h-5 w-3/4 rounded-lg" />
      {/* Description lines */}
      <div className="space-y-2">
        <Skeleton className="h-3.5 w-full rounded" />
        <Skeleton className="h-3.5 w-5/6 rounded" />
      </div>
      {/* Footer row */}
      <div className="flex items-center justify-between pt-2">
        <div className="flex -space-x-2">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-8 w-8 rounded-full" />
          ))}
        </div>
        <Skeleton className="h-4 w-16 rounded" />
      </div>
    </div>
  );
}

/** Row skeleton matching the Applications page table rows */
export function AppRowSkeleton() {
  return (
    <div
      className="flex items-center gap-4 px-6 py-5 rounded-2xl"
      style={{ backgroundColor: "var(--dl-bg-elevated)", border: "1px solid var(--dl-border-subtle)" }}
      aria-hidden="true"
    >
      <Skeleton className="h-10 w-10 rounded-xl shrink-0" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-4 w-48 rounded" />
        <Skeleton className="h-3 w-32 rounded" />
      </div>
      <Skeleton className="h-6 w-20 rounded-full" />
      <Skeleton className="h-6 w-16 rounded-full" />
      <Skeleton className="h-4 w-24 rounded" />
    </div>
  );
}

/** Row skeleton matching the Approvals page list items */
export function ApprovalRowSkeleton() {
  return (
    <div
      className="flex items-center gap-4 px-6 py-5 rounded-2xl"
      style={{ backgroundColor: "var(--dl-bg-elevated)", border: "1px solid var(--dl-border-subtle)" }}
      aria-hidden="true"
    >
      <Skeleton className="h-10 w-10 rounded-full shrink-0" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-4 w-56 rounded" />
        <Skeleton className="h-3 w-40 rounded" />
      </div>
      <Skeleton className="h-6 w-24 rounded-full" />
      <Skeleton className="h-8 w-20 rounded-xl" />
      <Skeleton className="h-8 w-20 rounded-xl" />
    </div>
  );
}

/** Bento skeleton matching the Catalogue page featured layout */
export function CatalogueBentoSkeleton() {
  return (
    <div className="grid grid-cols-12 gap-6" aria-hidden="true">
      {/* Featured large card */}
      <div
        className="col-span-8 rounded-3xl p-8 space-y-6"
        style={{ backgroundColor: "var(--dl-bg-elevated)", border: "1px solid var(--dl-border-subtle)" }}
      >
        <div className="flex items-center gap-3">
          <Skeleton className="h-12 w-12 rounded-2xl" />
          <div className="space-y-2">
            <Skeleton className="h-5 w-48 rounded" />
            <Skeleton className="h-3 w-32 rounded" />
          </div>
        </div>
        <div className="space-y-2">
          <Skeleton className="h-3.5 w-full rounded" />
          <Skeleton className="h-3.5 w-4/5 rounded" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-7 w-16 rounded-full" />
          <Skeleton className="h-7 w-20 rounded-full" />
          <Skeleton className="h-7 w-14 rounded-full" />
        </div>
      </div>
      {/* Side card */}
      <div
        className="col-span-4 rounded-3xl p-6 space-y-5"
        style={{ backgroundColor: "var(--dl-bg-elevated)", border: "1px solid var(--dl-border-subtle)" }}
      >
        <Skeleton className="h-10 w-10 rounded-xl" />
        <Skeleton className="h-4 w-3/4 rounded" />
        <div className="space-y-2">
          <Skeleton className="h-3 w-full rounded" />
          <Skeleton className="h-3 w-5/6 rounded" />
        </div>
        <Skeleton className="h-7 w-24 rounded-full" />
      </div>
      {/* Bottom row - 3 smaller cards */}
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="col-span-4 rounded-3xl p-6 space-y-4"
          style={{ backgroundColor: "var(--dl-bg-elevated)", border: "1px solid var(--dl-border-subtle)" }}
        >
          <Skeleton className="h-10 w-10 rounded-xl" />
          <Skeleton className="h-4 w-2/3 rounded" />
          <Skeleton className="h-3 w-full rounded" />
          <div className="flex gap-2">
            <Skeleton className="h-6 w-14 rounded-full" />
            <Skeleton className="h-6 w-16 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
}
