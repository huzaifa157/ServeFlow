import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Wordmark } from "@/components/brand";

/**
 * Auth pages get their own focused shell rather than the site chrome: a
 * sign-in screen with a full header and photographic footer invites the reader
 * to wander off mid-task.
 */
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main id="main" className="flex flex-1 flex-col">
      <div className="mx-auto flex h-20 w-full max-w-6xl items-center justify-between px-6">
        <Wordmark />
        <Link
          href="/menu"
          className="group inline-flex items-center gap-2 text-sm text-ink-muted transition-colors hover:text-ink"
        >
          View the menu
          <ArrowRight
            aria-hidden
            className="size-4 transition-transform group-hover:translate-x-0.5"
          />
        </Link>
      </div>

      <div className="flex flex-1 items-center justify-center px-6 py-12 sm:py-20">
        <div className="w-full max-w-sm">{children}</div>
      </div>
    </main>
  );
}
