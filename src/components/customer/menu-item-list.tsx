"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { AddToOrderDialog, type MenuItemForOrder } from "@/components/customer/add-to-order-dialog";
import { formatPrice, formatPriceDelta } from "@/lib/format";

export type MenuListItem = MenuItemForOrder & { imageUrl: string | null };

/**
 * Item photography, sized to be looked at rather than glanced past.
 *
 * A soft-cornered square rather than a circle: a circular mask crops the top
 * and bottom off a cup and reads as an avatar, where a square keeps the whole
 * frame and sits closer to the editorial treatment on the home page.
 *
 * Plain <img> rather than next/image on purpose - `imageUrl` is admin-supplied
 * and can point at any host, while next/image only loads hosts allow-listed in
 * next.config. Opening that list to `**` would let the image optimiser be
 * aimed at arbitrary URLs.
 */
function ItemImage({ src, name }: { src: string | null; name: string }) {
  const frame =
    "relative aspect-square w-24 shrink-0 overflow-hidden rounded-lg border border-line sm:w-32";

  if (!src) {
    return (
      <div className={`${frame} bg-canvas-sunk`}>
        <span
          aria-hidden
          className="absolute inset-0 grid place-items-center font-display text-3xl text-accent"
        >
          {name.charAt(0).toUpperCase()}
        </span>
      </div>
    );
  }

  return (
    <div className={frame}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt=""
        width={320}
        height={320}
        loading="lazy"
        decoding="async"
        className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
      />
    </div>
  );
}

export function MenuItemList({ items }: { items: MenuListItem[] }) {
  const [selected, setSelected] = useState<MenuListItem | null>(null);

  return (
    <>
      <ul className="mt-12 grid gap-x-12 gap-y-10 lg:grid-cols-2">
        {items.map((item) => (
          <li key={item.id} className="group flex gap-5">
            <ItemImage src={item.imageUrl} name={item.name} />

            {/* min-w-0 lets the dotted leader shrink instead of forcing the row
                wider than its column. */}
            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex items-baseline gap-3">
                <h3 className="font-display text-xl tracking-[0.06em] text-ink uppercase">
                  {item.name}
                </h3>
                {/* Dotted leader ties the name to its price across the gap -
                    the one piece of printed-menu typography worth borrowing. */}
                <span
                  aria-hidden
                  className="mb-1.5 h-px flex-1 border-b border-dotted border-line-strong"
                />
                <span className="shrink-0 font-display text-lg text-ink tabular">
                  {formatPrice(item.priceCents)}
                </span>
              </div>

              {item.description && (
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">{item.description}</p>
              )}

              {item.options.length > 0 && (
                <ul className="mt-3 flex flex-wrap gap-x-3 gap-y-1">
                  {item.options.map((option) => (
                    <li key={option.id} className="text-xs text-ink-muted">
                      {option.name}{" "}
                      <span className="text-accent tabular">
                        {formatPriceDelta(option.priceDeltaCents)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}

              {/* mt-auto pins the action to the bottom so buttons line up across
                  a row even when descriptions differ in length. */}
              <button
                type="button"
                onClick={() => setSelected(item)}
                className="mt-auto inline-flex w-fit items-center gap-1.5 pt-4 text-xs font-medium tracking-[0.12em] text-ink-soft uppercase transition-colors hover:text-accent"
              >
                <Plus aria-hidden className="size-3.5" />
                Add
                <span className="sr-only">{item.name} to your order</span>
                <span
                  aria-hidden
                  className="ml-1 h-px w-6 bg-line-strong transition-all duration-300 group-hover:w-10 group-hover:bg-accent"
                />
              </button>
            </div>
          </li>
        ))}
      </ul>

      <AddToOrderDialog
        // Remount per item so options, quantity and notes reset between items
        // rather than carrying the previous selection over.
        key={selected?.id ?? "closed"}
        item={selected}
        open={selected !== null}
        onClose={() => setSelected(null)}
      />
    </>
  );
}
