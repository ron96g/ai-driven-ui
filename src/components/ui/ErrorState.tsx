"use client";

import { cn } from "@/lib/utils";

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  className?: string;
}

export function ErrorState({
  title = "Something went wrong",
  message,
  onRetry,
  className,
}: ErrorStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-2xl border border-error-container bg-error-container/30 p-8 text-center",
        className,
      )}
    >
      <span className="material-symbols-outlined mb-3 text-[48px] text-error">
        error
      </span>
      <h3 className="font-headline text-lg font-bold text-on-surface">
        {title}
      </h3>
      <p className="mt-1 max-w-md text-sm text-on-surface-variant">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 rounded-full border border-outline-variant px-5 py-2 text-sm font-medium text-on-surface transition-colors hover:bg-surface-container-high"
        >
          <span className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px]">
              refresh
            </span>
            Try again
          </span>
        </button>
      )}
    </div>
  );
}
