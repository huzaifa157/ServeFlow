import type { ReactNode } from "react";
import { TriangleAlert } from "lucide-react";
import { cn } from "@/lib/cn";

/**
 * Loading placeholder. Skeletons are shaped like the content they stand in for,
 * so the layout does not jump when real data arrives - a centred spinner tells
 * the user nothing about what is coming.
 */
export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn("animate-pulse rounded-md bg-canvas-sunk", className)}
    />
  );
}

/**
 * Inline error. `role="alert"` so screen readers announce it when it appears
 * rather than only on focus.
 */
export function ErrorNotice({
  title,
  description,
  action,
  className,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-start gap-3 rounded-lg border border-danger-line bg-danger-soft p-5 sm:flex-row sm:items-center",
        className,
      )}
    >
      <TriangleAlert aria-hidden className="size-5 shrink-0 text-danger" strokeWidth={1.75} />
      <div className="flex-1">
        <p className="font-medium text-danger">{title}</p>
        {description && <p className="mt-1 text-sm leading-relaxed text-ink-soft">{description}</p>}
      </div>
      {action}
    </div>
  );
}
