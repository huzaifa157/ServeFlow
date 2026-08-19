import { Skeleton } from "@/components/ui/states";

export default function ShopLoading() {
  return (
    <>
      <div className="min-h-[clamp(13rem,30vh,19rem)] bg-canvas-sunk" />

      <div className="mx-auto max-w-6xl px-6 py-14 sm:py-16">
        <span className="sr-only" role="status">
          Loading products
        </span>

        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-14">
          <div>
            {/* Fixed widths here overflowed a 320px viewport - the skeleton
                has to be as responsive as the content it stands in for. */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-5">
              <Skeleton className="h-4 w-32 sm:w-44" />
              <Skeleton className="h-10 w-28 sm:w-40" />
            </div>

            <div className="mt-10 grid grid-cols-2 gap-x-6 gap-y-12 sm:gap-x-8 lg:grid-cols-3">
              {Array.from({ length: 9 }, (_, index) => (
                <div key={index}>
                  <Skeleton className="aspect-square w-full rounded-none" />
                  <Skeleton className="mx-auto mt-5 h-5 w-32" />
                  <Skeleton className="mx-auto mt-3 h-4 w-16" />
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-10">
            <Skeleton className="h-11 w-full" />
            {[0, 1].map((panel) => (
              <div key={panel}>
                <Skeleton className="h-6 w-40" />
                <div className="mt-5 space-y-3">
                  {[0, 1, 2, 3].map((row) => (
                    <Skeleton key={row} className="h-4 w-full" />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
