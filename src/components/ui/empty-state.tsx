import type { ComponentType, ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Shown when there is genuinely nothing to display. Always says what happened
 * and, where one exists, what resolves it - never placeholder rows standing in
 * for real data.
 */
export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: {
  icon?: ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center rounded-lg border border-dashed border-line-strong bg-surface px-6 py-14 text-center",
        className,
      )}
    >
      {Icon && (
        <span className="mb-5 inline-flex size-11 items-center justify-center rounded-full bg-canvas-sunk text-accent">
          <Icon aria-hidden className="size-5" />
        </span>
      )}
      <p className="font-display text-xl text-ink">{title}</p>
      {description && (
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-ink-muted">{description}</p>
      )}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
