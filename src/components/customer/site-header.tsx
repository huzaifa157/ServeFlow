import Link from "next/link";
import { auth } from "@/auth";
import { Wordmark } from "@/components/brand";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { CartPanel } from "@/components/customer/cart-panel";
import { cn } from "@/lib/cn";

/**
 * Server Component: reads the session directly via `auth()`, so signed-in state
 * is in the initial HTML - no SessionProvider, no client-side session fetch, no
 * logged-out flash.
 *
 * `overlay` lays the header over a full-bleed hero image in white, with no
 * background of its own. Every other page uses the solid variant.
 *
 * Only two customer destinations exist, so a hamburger would cost a tap for
 * nothing; the nav sheds labels instead of collapsing.
 */
export async function SiteHeader({ overlay = false }: { overlay?: boolean }) {
  const session = await auth();
  const user = session?.user;

  const linkClass = cn(
    "rounded px-1 py-1 text-[13px] tracking-wide uppercase transition-colors",
    overlay ? "text-white/75 hover:text-white" : "text-ink-muted hover:text-ink",
  );

  return (
    <header
      className={cn(
        "z-40",
        overlay
          ? "absolute inset-x-0 top-0"
          : "sticky top-0 border-b border-line bg-surface",
      )}
    >
      {/* Tight at the small end: wordmark + Menu + Shop + cart + Sign in does
          not fit a 320px viewport at the desktop rhythm. */}
      <div className="mx-auto flex h-20 max-w-6xl items-center justify-between gap-3 px-4 sm:gap-6 sm:px-6">
        <Wordmark
          tone={overlay ? "inverse" : "ink"}
          className="text-[19px] sm:text-[22px]"
        />

        <nav aria-label="Main" className="flex items-center gap-2.5 sm:gap-5 lg:gap-7">
          <Link href="/menu" className={linkClass}>
            Menu
          </Link>

          <Link href="/shop" className={linkClass}>
            Shop
          </Link>

          {user?.role === "ADMIN" && (
            <Link href="/admin/menu" className={cn(linkClass, "hidden sm:inline-block")}>
              Console
            </Link>
          )}

          <CartPanel variant={overlay ? "overlayGhost" : "ghost"} />

          {user ? (
            <SignOutButton
              variant={overlay ? "overlayGhost" : "ghost"}
              iconOnly
              className="uppercase tracking-wide"
            />
          ) : (
            <Link href="/login" className={linkClass}>
              Sign in
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
