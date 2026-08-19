"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Armchair, Package, UtensilsCrossed, Store } from "lucide-react";
import { cn } from "@/lib/cn";

const NAV = [
  { href: "/admin/menu", label: "Menu", icon: UtensilsCrossed },
  { href: "/admin/shop", label: "Shop", icon: Package },
  { href: "/admin/tables", label: "Tables", icon: Armchair },
  { href: "/menu", label: "View site", icon: Store, external: true },
] as const;

/**
 * Client component only because the active item needs the current path.
 * `startsWith` rather than equality so a future /admin/menu/[id] still marks
 * its parent as current.
 */
export function AdminNav() {
  const pathname = usePathname();

  return (
    // Horizontal on a phone, where the sidebar collapses to a top bar; the
    // "Manage" grouping label only makes sense in the vertical rail.
    //
    // Scrollable rather than wrapping: the bar is a fixed-height strip, and a
    // third destination already overflows a 320px screen. Vertical rail from
    // `lg`, where overflow must be visible again.
    <nav
      aria-label="Admin"
      className="no-scrollbar flex min-w-0 items-center gap-1 overflow-x-auto lg:block lg:space-y-1 lg:overflow-x-visible"
    >
      <p className="hidden px-3 pb-2 text-xs font-medium tracking-[0.16em] text-shell-muted uppercase lg:block">
        Manage
      </p>

      {NAV.map(({ href, label, icon: Icon, ...rest }) => {
        const isExternal = "external" in rest && rest.external;
        const isActive = !isExternal && pathname.startsWith(href);

        return (
          <Link
            key={href}
            href={href}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "flex shrink-0 items-center gap-2 rounded-md px-3 py-2 text-sm whitespace-nowrap transition-colors lg:gap-3",
              isActive
                ? "bg-shell-raised font-medium text-shell-ink"
                : "text-shell-muted hover:bg-shell-raised/60 hover:text-shell-ink",
            )}
          >
            <Icon aria-hidden className="size-4 shrink-0" strokeWidth={1.75} />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
