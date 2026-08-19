"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Button, buttonClasses } from "@/components/ui/button";
import { ErrorNotice } from "@/components/ui/states";
import { Wordmark } from "@/components/brand";

/**
 * Root error boundary. Must be a Client Component - `reset()` re-renders the
 * failed segment in place, which needs client-side state.
 *
 * The user is shown a plain apology, never `error.message`: a thrown database
 * error can carry connection strings and table names.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // The digest is Next's server-side correlation id - the only safe handle
    // for matching this screen to the real stack trace in the logs.
    console.error("Unhandled error", error.digest ?? error);
  }, [error]);

  return (
    <div className="flex min-h-svh flex-col">
      <div className="border-b border-line bg-surface">
        <div className="mx-auto flex h-20 max-w-6xl items-center px-6">
          <Wordmark />
        </div>
      </div>

      <div className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center px-6 py-20">
        <ErrorNotice
          title="Something went wrong at our end"
          description="The page could not be loaded. Trying again often clears it; if not, please come back shortly."
        />

        <div className="mt-8 flex flex-wrap gap-3">
          <Button onClick={reset}>Try again</Button>
          <Link href="/" className={buttonClasses("secondary")}>
            Back to the home page
          </Link>
        </div>

        {error.digest && (
          <p className="mt-8 text-xs text-ink-muted">
            Reference: <span className="font-mono">{error.digest}</span>
          </p>
        )}
      </div>
    </div>
  );
}
