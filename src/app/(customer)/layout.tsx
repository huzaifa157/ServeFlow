import type { ReactNode } from "react";
import { SiteHeader } from "@/components/customer/site-header";
import { SiteFooter } from "@/components/customer/site-footer";

/**
 * Chrome for every customer-facing page except the home page, which sits
 * outside this group so it can use the header's `overlay` variant over its
 * full-bleed hero. Here the solid header is what's wanted.
 */
export default function CustomerLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter />
    </>
  );
}
