import Link from "next/link";
import { buttonClasses } from "@/components/ui/button";
import { Ornament } from "@/components/ui/ornament";
import { Wordmark } from "@/components/brand";

export default function NotFound() {
  return (
    <div className="flex min-h-svh flex-col">
      <div className="border-b border-line bg-surface">
        <div className="mx-auto flex h-20 max-w-6xl items-center px-6">
          <Wordmark />
        </div>
      </div>

      <div className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center px-6 py-20 text-center">
        <p className="eyebrow text-accent">404</p>
        <h1 className="mt-5 font-display text-4xl text-balance text-ink sm:text-5xl">
          We could not find that page.
        </h1>

        <Ornament className="my-8" />

        <p className="text-ink-muted">
          The link may be out of date, or the page may have moved.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/menu" className={buttonClasses("primary")}>
            View the menu
          </Link>
          <Link href="/" className={buttonClasses("secondary")}>
            Back to the home page
          </Link>
        </div>
      </div>
    </div>
  );
}
