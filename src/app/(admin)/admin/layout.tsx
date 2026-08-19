import type { ReactNode } from "react";
import { auth } from "@/auth";
import { Brand } from "@/components/brand";
import { AdminNav } from "@/components/admin/admin-nav";
import { SignOutButton } from "@/components/auth/sign-out-button";

/**
 * Operator console shell: espresso chrome and a cool grey canvas, so staff
 * never mistake this for the customer site.
 *
 * Authorisation is NOT enforced here. Layouts do not re-run on every
 * navigation, which makes them the wrong place for an access check -
 * `requireRole("ADMIN")` stays at the top of each page. `auth()` here is for
 * display only.
 */
export default async function AdminLayout({ children }: { children: ReactNode }) {
  const session = await auth();
  const user = session?.user;

  return (
    <div className="flex min-h-svh flex-col lg:flex-row">
      {/* Sticky, not merely h-svh: the item table is taller than the viewport,
          and a fixed-height sidebar would simply stop partway down the scroll
          leaving bare canvas beside the rows. */}
      <aside className="flex shrink-0 flex-col gap-6 border-b border-shell-line bg-shell px-4 py-4 lg:sticky lg:top-0 lg:h-svh lg:w-60 lg:justify-between lg:border-r lg:border-b-0 lg:py-6">
        <div className="flex min-w-0 items-center justify-between gap-3 lg:block">
          <Brand href="/admin/menu" tone="dark" className="shrink-0 px-1" />

          <div className="flex min-w-0 items-center gap-2 lg:mt-8 lg:block">
            <AdminNav />
            {/* The signed-in block below is desktop-only, so the phone bar
                needs its own way out of the console. */}
            {user && (
              <SignOutButton variant="overlayGhost" iconOnly className="lg:hidden" />
            )}
          </div>
        </div>

        {user && (
          <div className="hidden border-t border-shell-line pt-4 lg:block">
            <p className="truncate px-3 text-sm text-shell-ink">{user.name ?? user.email}</p>
            <p className="px-3 text-xs tracking-wide text-shell-muted uppercase">{user.role}</p>
            <SignOutButton variant="overlayGhost" className="mt-2 w-full justify-start" />
          </div>
        )}
      </aside>

      <main id="main" className="min-w-0 flex-1 bg-admin-canvas">
        {children}
      </main>
    </div>
  );
}
