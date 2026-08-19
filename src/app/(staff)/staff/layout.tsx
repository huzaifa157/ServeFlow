import type { ReactNode } from "react";
import Link from "next/link";
import { auth } from "@/auth";
import { Brand } from "@/components/brand";
import { SignOutButton } from "@/components/auth/sign-out-button";

/**
 * Counter-facing shell. Same espresso chrome as the admin console, but a
 * single-purpose top bar rather than a sidebar - staff work one screen, often
 * on a tablet propped by the machine.
 *
 * Authorisation is enforced in the page, not here: layouts do not re-run on
 * every navigation.
 */
export default async function StaffLayout({ children }: { children: ReactNode }) {
  const session = await auth();
  const user = session?.user;

  return (
    <div className="flex min-h-svh flex-col bg-admin-canvas">
      <header className="sticky top-0 z-30 border-b border-shell-line bg-shell">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-6">
            <Brand href="/staff" tone="dark" />
            <span className="hidden text-xs tracking-[0.16em] text-shell-muted uppercase sm:inline">
              Counter
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/menu"
              className="rounded px-2 py-1 text-sm text-shell-muted transition-colors hover:text-shell-ink"
            >
              View site
            </Link>
            {user && (
              <>
                <span className="hidden max-w-[18ch] truncate border-l border-shell-line pl-3 text-sm text-shell-ink sm:inline">
                  {user.name ?? user.email}
                </span>
                <SignOutButton variant="overlayGhost" iconOnly />
              </>
            )}
          </div>
        </div>
      </header>

      <main id="main" className="flex-1">
        {children}
      </main>
    </div>
  );
}
