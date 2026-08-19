import Link from "next/link";
import { formatPrice } from "@/lib/format";
import { shopHref } from "@/lib/query";
import { cn } from "@/lib/cn";

type Category = { id: string; name: string; slug: string; _count: { products: number } };
type Tag = { id: string; name: string; slug: string };
type TopProduct = {
  id: string;
  name: string;
  imageUrl: string | null;
  priceCents: number;
  salePriceCents: number | null;
  rating: number | null;
};

function Stars({ rating }: { rating: number }) {
  return (
    <span
      className="text-xs tracking-[0.15em] text-accent"
      aria-label={`Rated ${rating} out of 5`}
      role="img"
    >
      {"★".repeat(rating)}
      <span className="text-line-strong">{"★".repeat(5 - rating)}</span>
    </span>
  );
}

function PanelHeading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="font-display text-xl tracking-[0.06em] text-ink uppercase">{children}</h2>
  );
}

/**
 * Every filter is a plain <Link> carrying query params, so filtering works
 * without JavaScript and each filtered view is a URL someone can share or
 * bookmark. Clicking an active filter clears it.
 */
export function ShopSidebar({
  categories,
  tags,
  topRated,
  params,
}: {
  categories: Category[];
  tags: Tag[];
  topRated: TopProduct[];
  params: Record<string, string | undefined>;
}) {
  return (
    <aside className="space-y-10">
      <section>
        <PanelHeading>Product categories</PanelHeading>
        <ul className="mt-5 space-y-2.5 text-sm">
          {categories.map((category) => {
            const isActive = params.category === category.slug;
            return (
              <li key={category.id}>
                <Link
                  // Changing a filter resets to page 1 - staying on page 3 of a
                  // now two-page result set would show an empty grid.
                  href={shopHref(params, {
                    category: isActive ? null : category.slug,
                    page: null,
                  })}
                  aria-current={isActive ? "true" : undefined}
                  className={cn(
                    "flex items-center justify-between gap-3 rounded transition-colors",
                    isActive ? "font-medium text-accent" : "text-ink-muted hover:text-ink",
                  )}
                >
                  {category.name}
                  <span className="text-xs text-ink-muted tabular">
                    {category._count.products}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section>
        <PanelHeading>Product tags</PanelHeading>
        <ul className="mt-5 flex flex-wrap gap-x-3 gap-y-2 text-sm">
          {tags.map((tag) => {
            const isActive = params.tag === tag.slug;
            return (
              <li key={tag.id}>
                <Link
                  href={shopHref(params, { tag: isActive ? null : tag.slug, page: null })}
                  aria-current={isActive ? "true" : undefined}
                  className={cn(
                    "rounded transition-colors",
                    isActive ? "font-medium text-accent" : "text-ink-muted hover:text-ink",
                  )}
                >
                  {tag.name}
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {topRated.length > 0 && (
        <section>
          <PanelHeading>Top rated</PanelHeading>
          <ul className="mt-5 space-y-5">
            {topRated.map((product) => (
              <li key={product.id} className="flex gap-4">
                {product.imageUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={product.imageUrl}
                    alt=""
                    width={56}
                    height={56}
                    loading="lazy"
                    decoding="async"
                    className="size-14 shrink-0 object-cover"
                  />
                )}
                <div className="min-w-0">
                  <p className="truncate text-sm text-ink">{product.name}</p>
                  {product.rating !== null && <Stars rating={product.rating} />}
                  <p className="mt-1 flex items-baseline gap-2 text-sm tabular">
                    {product.salePriceCents !== null ? (
                      <>
                        <s className="text-ink-muted">{formatPrice(product.priceCents)}</s>
                        <span className="text-danger">
                          {formatPrice(product.salePriceCents)}
                        </span>
                      </>
                    ) : (
                      <span className="text-ink-soft">{formatPrice(product.priceCents)}</span>
                    )}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </aside>
  );
}
