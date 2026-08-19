import { cn } from "@/lib/cn";

/**
 * Hairline - diamond - hairline divider, sitting under a centred heading.
 * `inverse` is for dark photographic panels, where the ink ramp has nothing
 * to work with.
 */
export function Ornament({
  tone = "ink",
  className,
}: {
  tone?: "ink" | "inverse";
  className?: string;
}) {
  const rule = tone === "ink" ? "bg-line-strong" : "bg-white/30";

  return (
    <div aria-hidden className={cn("flex items-center justify-center gap-3", className)}>
      <span className={cn("h-px w-12", rule)} />
      <span className={cn("size-1.5 rotate-45", tone === "ink" ? "bg-accent" : "bg-accent-line")} />
      <span className={cn("h-px w-12", rule)} />
    </div>
  );
}
