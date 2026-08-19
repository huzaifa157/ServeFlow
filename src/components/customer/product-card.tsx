import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/cn";

type ProductCardProduct = {
  name: string;
  imageUrl: string | null;
  priceCents: number;
  salePriceCents: number | null;
  status: "ACTIVE" | "SOLD_OUT";
  isNew: boolean;
};

/**
 * Corner ribbon. At most one per card - three competing flags is noise.
 *
 * Not aria-hidden: "New" is carried by nothing else on the card, so hiding the
 * ribbon from assistive tech would lose it entirely. Rotation is purely visual
 * and does not affect how it is read out.
 */
function Flag({ label, tone }: { label: string; tone: "accent" | "danger" | "ink" }) {
  return (
    <div className="pointer-events-none absolute top-0 right-0 size-24 overflow-hidden">
      <span
        className={cn(
          "absolute top-4 -right-9 w-32 rotate-45 py-1 text-center text-xs font-medium tracking-[0.1em] text-white uppercase",
          tone === "accent" && "bg-accent",
          tone === "danger" && "bg-danger",
          tone === "ink" && "bg-ink",
        )}
      >
        {label}
      </span>
    </div>
  );
}

export function ProductCard({ product }: { product: ProductCardProduct }) {
  const isSoldOut = product.status === "SOLD_OUT";
  const isOnSale = product.salePriceCents !== null;

  return (
    <article className="group">
      <div className="relative overflow-hidden bg-canvas-sunk">
        {product.imageUrl ? (
          // Plain <img> for the same reason as the menu thumbnails: imageUrl is
          // free-form data, and next/image only loads hosts allow-listed in
          // next.config - a stray host would throw at render and take the whole
          // page down.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.imageUrl}
            alt=""
            width={800}
            height={800}
            loading="lazy"
            decoding="async"
            className={cn(
              "aspect-square w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]",
              isSoldOut && "opacity-55 grayscale",
            )}
          />
        ) : (
          <div className="flex aspect-square w-full items-center justify-center font-display text-3xl text-accent">
            {product.name.charAt(0).toUpperCase()}
          </div>
        )}

        {isSoldOut ? (
          <Flag label="Sold" tone="ink" />
        ) : isOnSale ? (
          <Flag label="Sale" tone="danger" />
        ) : product.isNew ? (
          <Flag label="New" tone="accent" />
        ) : null}
      </div>

      <div className="mt-5 text-center">
        <h3 className="font-display text-lg tracking-[0.06em] text-ink uppercase">
          {product.name}
        </h3>

        <p className="mt-2 flex items-baseline justify-center gap-2 text-[15px] tabular">
          {isOnSale ? (
            <>
              {/* <s> rather than a line-through class: the price really has been
                  superseded, and the element says so to a screen reader. */}
              <s className="text-ink-muted">{formatPrice(product.priceCents)}</s>
              <span className="font-medium text-danger">
                {formatPrice(product.salePriceCents as number)}
              </span>
            </>
          ) : (
            <span className={cn(isSoldOut ? "text-ink-muted" : "text-ink-soft")}>
              {formatPrice(product.priceCents)}
            </span>
          )}
        </p>

        {isSoldOut && (
          <p className="mt-1 text-xs tracking-wide text-ink-muted uppercase">Out of stock</p>
        )}
      </div>
    </article>
  );
}
