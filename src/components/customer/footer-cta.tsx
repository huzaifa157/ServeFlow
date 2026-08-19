"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { buttonClasses } from "@/components/ui/button";
import { CAFE_MAPS_URL } from "@/lib/cafe";

/**
 * The closing band's action. A tiny client island purely so the button is not
 * circular: pointing "View the menu" at /menu while the reader is already on
 * /menu is a dead end, so there it offers directions instead.
 */
export function FooterCta() {
  const onMenuPage = usePathname() === "/menu";

  if (onMenuPage) {
    return (
      <a
        href={CAFE_MAPS_URL}
        target="_blank"
        rel="noreferrer"
        className={buttonClasses("inverse", "lg")}
      >
        Get directions
        <ExternalLink aria-hidden className="size-4" />
        <span className="sr-only">(opens in a new tab)</span>
      </a>
    );
  }

  return (
    <Link href="/menu" className={buttonClasses("inverse", "lg")}>
      View the menu
    </Link>
  );
}
