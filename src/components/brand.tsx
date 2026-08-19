import Link from "next/link";
import { Coffee } from "lucide-react";
import { cn } from "@/lib/cn";

/**
 * Two identities, on purpose.
 *
 * `Wordmark` is the cafe: a serif wordmark, no icon. Used on every
 * customer-facing surface, where an icon-in-a-rounded-square would read as
 * SaaS rather than hospitality.
 *
 * `Brand` is the operator console: a compact mark plus label, which survives a
 * 240px sidebar and reads as a tool.
 */
export function Wordmark({
  href = "/",
  tone = "ink",
  className,
}: {
  href?: string;
  tone?: "ink" | "inverse";
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "font-display text-[22px] leading-none tracking-tight",
        tone === "ink" ? "text-ink" : "text-white",
        className,
      )}
    >
      ServeFlow
    </Link>
  );
}

/**
 * The circular crest, for the hero only. Built as inline SVG rather than an
 * image so it inherits `currentColor` and stays crisp at any size - and so the
 * wordmark inside it uses the same display face as the rest of the site.
 */
export function BrandEmblem({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 200 200"
      className={className}
      role="img"
      aria-labelledby="brand-emblem-title"
    >
      <title id="brand-emblem-title">ServeFlow coffee house, established 2026</title>

      <defs>
        {/* Top text rides over the top of the circle; bottom text runs under it.
            Opposite sweep flags keep both reading left to right. */}
        <path id="emblem-arc-top" d="M 38,100 A 62,62 0 0 1 162,100" fill="none" />
        <path id="emblem-arc-bottom" d="M 38,100 A 62,62 0 0 0 162,100" fill="none" />
      </defs>

      <g fill="none" stroke="currentColor">
        <circle cx="100" cy="100" r="96" strokeOpacity="0.5" />
        <circle cx="100" cy="100" r="82" strokeOpacity="0.22" />
      </g>

      <g fill="currentColor" fontSize="10.5" fontWeight="500" letterSpacing="4">
        <text>
          <textPath href="#emblem-arc-top" startOffset="50%" textAnchor="middle">
            COFFEE HOUSE
          </textPath>
        </text>
        <text>
          <textPath href="#emblem-arc-bottom" startOffset="50%" textAnchor="middle">
            EST. 2026
          </textPath>
        </text>
      </g>

      <text
        x="100"
        y="103"
        textAnchor="middle"
        fill="currentColor"
        fontSize="30"
        style={{ fontFamily: "var(--font-display)" }}
      >
        ServeFlow
      </text>

      <g stroke="currentColor" strokeOpacity="0.45">
        <line x1="74" y1="118" x2="126" y2="118" />
      </g>
    </svg>
  );
}

export function BrandMark({
  tone = "light",
  className,
}: {
  tone?: "light" | "dark";
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex size-8 items-center justify-center rounded-md",
        tone === "light" ? "bg-ink text-white" : "bg-accent text-white",
        className,
      )}
    >
      <Coffee className="size-[18px]" strokeWidth={1.75} />
    </span>
  );
}

export function Brand({
  href = "/",
  tone = "light",
  className,
}: {
  href?: string;
  tone?: "light" | "dark";
  className?: string;
}) {
  return (
    <Link href={href} className={cn("inline-flex items-center gap-2.5 rounded-md", className)}>
      <BrandMark tone={tone} />
      <span
        className={cn(
          "text-[15px] font-semibold tracking-tight",
          tone === "light" ? "text-ink" : "text-shell-ink",
        )}
      >
        ServeFlow
      </span>
    </Link>
  );
}
