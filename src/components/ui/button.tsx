import type { ButtonHTMLAttributes } from "react";
import { LoaderCircle } from "lucide-react";
import { cn } from "@/lib/cn";

export type ButtonVariant =
  | "primary"
  | "accent"
  | "secondary"
  | "ghost"
  | "danger"
  | "inverse"
  | "overlayGhost";
export type ButtonSize = "sm" | "md" | "lg";

/**
 * Button hierarchy, strongest to weakest:
 *   primary      - espresso, the single most important action on a screen
 *   accent       - coffee brown, sparingly, for emphasis over primary
 *   secondary    - outlined, the alternative sitting beside a primary
 *   ghost        - chromeless, for table-row and toolbar actions
 *   danger       - outlined red, destructive actions only
 *
 * Two more exist only for type sitting on photography, where the ink ramp has
 * no contrast to work with:
 *   inverse      - solid white, the hero CTA
 *   overlayGhost - chromeless white, the hero nav
 */
const variantClasses: Record<ButtonVariant, string> = {
  primary: "bg-ink text-white shadow-xs hover:bg-ink-soft active:bg-ink",
  accent: "bg-accent text-white shadow-xs hover:bg-accent-hover active:bg-accent-hover",
  secondary:
    "border border-line-strong bg-surface text-ink hover:bg-surface-hover active:bg-canvas-sunk",
  ghost: "text-ink-soft hover:bg-canvas-sunk hover:text-ink active:bg-line",
  danger:
    "border border-danger-line bg-surface text-danger hover:bg-danger-soft active:bg-danger-soft",
  inverse: "bg-white text-ink hover:bg-canvas active:bg-canvas-sunk",
  overlayGhost:
    "text-white/80 hover:bg-white/10 hover:text-white active:bg-white/15 focus-visible:outline-white",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-8 gap-1.5 px-2.5 text-[13px]",
  md: "h-10 gap-2 px-4 text-sm",
  lg: "h-11 gap-2 px-5 text-[15px]",
};

/** Shared with `Link`, which can't be a <button> but must look identical. */
export function buttonClasses(
  variant: ButtonVariant = "primary",
  size: ButtonSize = "md",
  className?: string,
): string {
  return cn(
    "inline-flex shrink-0 items-center justify-center rounded-md font-medium whitespace-nowrap",
    "transition-colors duration-150",
    "disabled:pointer-events-none disabled:opacity-50",
    variantClasses[variant],
    sizeClasses[size],
    className,
  );
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
};

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  disabled,
  className,
  children,
  // Buttons inside a <form> opt into "submit" explicitly; defaulting to
  // "button" stops stray icon buttons from submitting the form around them.
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={buttonClasses(variant, size, className)}
      {...props}
    >
      {loading && <LoaderCircle aria-hidden className="size-4 animate-spin" />}
      {children}
    </button>
  );
}
