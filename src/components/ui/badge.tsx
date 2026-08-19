import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type BadgeTone = "neutral" | "success" | "info" | "warn" | "danger";

const toneClasses: Record<BadgeTone, string> = {
  neutral: "border-line-strong bg-canvas-sunk text-ink-soft",
  success: "border-success-line bg-success-soft text-success",
  info: "border-info-line bg-info-soft text-info",
  warn: "border-warn-line bg-warn-soft text-warn",
  danger: "border-danger-line bg-danger-soft text-danger",
};

/**
 * Status badges always carry a text label - colour alone would fail both
 * colour-blind users and greyscale printing, and these statuses (available /
 * archived) are operational decisions, not decoration.
 */
export function Badge({
  tone = "neutral",
  children,
  className,
}: {
  tone?: BadgeTone;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium",
        toneClasses[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
