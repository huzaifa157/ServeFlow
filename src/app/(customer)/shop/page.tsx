import type { Metadata } from "next";
import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { PackageSearch } from "lucide-react";
import {
  listProducts,
  listProductCategories,
  listProductTags,
  listTopRatedProducts,
} from "@/lib/server/services/product-service";
import { productQuerySchema } from "@/lib/validation/product";
import { ProductCard } from "@/components/customer/product-card";
import { ShopSidebar } from "@/components/customer/shop-sidebar";
import { SortSelect, ProductSearch } from "@/components/customer/shop-controls";
import { EmptyState } from "@/components/ui/empty-state";
import { buttonClasses } from "@/components/ui/button";
import { shopHref } from "@/lib/query";
import { cn } from "@/lib/cn";

const BANNER_IMAGE =
  "https://images.unsplash.com/photo-1524350876685-274059332603?auto=format&fit=crop&w=2400&q=85";

export const metadata: Metadata = { title: "Shop" };

// Same reasoning as /menu: the catalogue must reflect the database on every
// request, not whatever it held at build time.
export const dynamic = "force-dynamic";

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const raw = await searchParams;
  // Collapse repeated params (?tag=a&tag=b) to the first value before parsing.
  const flat = Object.fromEntries(
    Object.entries(raw).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value]),
  ) as Record<string, string | undefined>;

  const query = productQuerySchema.parse(flat);

  const [result, categories, tags, topRated] = await Promise.all([
    listProducts(query),
    listProductCategories(),
    listProductTags(),
    listTopRatedProducts(3),
  ]);

  const hasFilters = Boolean(query.category || query.tag || query.q);

  return (
    <>
      <section className="relative isolate flex min-h-[clamp(13rem,30vh,19rem)] items-center overflow-hidden">
        <Image src={BANNER_IMAGE} alt="" fill priority sizes="100vw" className="object-cover" />
        <div aria-hidden className="absolute inset-0 bg-ink/70" />
        <div className="relative mx-auto w-full max-w-6xl px-6 py-12 text-center">
          <p className="eyebrow text-accent-line">The shop</p>
          <h1 className="mt-5 font-display text-[clamp(1.9rem,3.5vh_+_1.1vw,3rem)] leading-[1.1] text-balance text-white">
            Beans and kit for home.
          </h1>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-6 py-14 sm:py-16">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-14">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
              <p className="text-sm text-ink-muted">
                {result.total === 0
                  ? "No results"
                  : `Showing ${result.from}–${result.to} of ${result.total} results`}
              </p>
              <Suspense fallback={null}>
                <SortSelect />
              </Suspense>
            </div>

            {result.products.length === 0 ? (
              <EmptyState
                className="mt-12"
                icon={PackageSearch}
                title="Nothing matches that"
                description="Try a different category or tag, or clear the filters to see everything."
                action={
                  hasFilters ? (
                    <Link href="/shop" className={buttonClasses("secondary")}>
                      Clear filters
                    </Link>
                  ) : undefined
                }
              />
            ) : (
              <ul className="mt-10 grid grid-cols-2 gap-x-6 gap-y-12 sm:gap-x-8 lg:grid-cols-3">
                {result.products.map((product) => (
                  <li key={product.id}>
                    <ProductCard product={product} />
                  </li>
                ))}
              </ul>
            )}

            {result.pageCount > 1 && (
              <nav aria-label="Pagination" className="mt-16 flex justify-center gap-2">
                {Array.from({ length: result.pageCount }, (_, index) => index + 1).map((page) => {
                  const isActive = page === result.page;
                  return (
                    <Link
                      key={page}
                      href={shopHref(flat, { page: page === 1 ? null : page })}
                      aria-current={isActive ? "page" : undefined}
                      className={cn(
                        "grid size-10 place-items-center rounded-md text-sm transition-colors tabular",
                        isActive
                          ? "bg-ink font-medium text-white"
                          : "text-ink-muted hover:bg-canvas-sunk hover:text-ink",
                      )}
                    >
                      {page}
                    </Link>
                  );
                })}
              </nav>
            )}
          </div>

          <div className="space-y-10">
            <Suspense fallback={null}>
              <ProductSearch />
            </Suspense>
            <ShopSidebar
              categories={categories}
              tags={tags}
              topRated={topRated}
              params={flat}
            />
          </div>
        </div>
      </div>
    </>
  );
}
