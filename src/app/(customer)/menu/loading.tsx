import { Skeleton } from "@/components/ui/states";

/**
 * Shaped like the real page - banner, rail, then two category groups - so the
 * layout does not jump when the data lands. A centred spinner would tell the
 * reader nothing about what is arriving.
 */
export default function MenuLoading() {
  return (
    <>
      <div className="min-h-[clamp(15rem,36vh,22rem)] bg-canvas-sunk" />

      <div className="border-b border-line bg-canvas">
        <div className="mx-auto flex max-w-5xl gap-1.5 px-6 py-3">
          <Skeleton className="h-9 w-24 rounded-full" />
          <Skeleton className="h-9 w-28 rounded-full" />
          <Skeleton className="h-9 w-20 rounded-full" />
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-6 py-16 sm:py-20">
        <span className="sr-only" role="status">
          Loading the menu
        </span>

        {[0, 1].map((group) => (
          <div key={group} className="pb-14">
            <div className="flex items-baseline justify-between border-b border-line pb-4">
              <Skeleton className="h-8 w-40" />
              <Skeleton className="h-4 w-14" />
            </div>

            <div className="mt-8 grid gap-x-14 gap-y-9 lg:grid-cols-2">
              {[0, 1, 2, 3].map((row) => (
                <div key={row}>
                  <div className="flex items-baseline gap-3">
                    <Skeleton className="h-6 w-32" />
                    <span aria-hidden className="mb-1.5 h-px flex-1 bg-line" />
                    <Skeleton className="h-4 w-16" />
                  </div>
                  <Skeleton className="mt-3 h-4 w-3/4" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
