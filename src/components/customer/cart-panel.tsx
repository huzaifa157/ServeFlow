"use client";

import { useState } from "react";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import { Button, buttonClasses, type ButtonVariant } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { useCart } from "@/components/customer/use-cart";
import { formatPrice, formatPriceDelta } from "@/lib/format";
import { lineTotalCents } from "@/lib/cart";

/**
 * The trigger lives in the header; the panel itself is a dialog.
 *
 * The checkout button here is real as of the ordering phase: it hands off to
 * /checkout, which requires a signed-in account and posts to /api/orders.
 */
export function CartPanel({
  variant = "ghost",
}: {
  variant?: ButtonVariant;
}) {
  const { lines, itemCount, subtotalCents, isReady, setQuantity, remove, clear } = useCart();
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        variant={variant}
        size="sm"
        onClick={() => setOpen(true)}
        aria-label={`Your order, ${itemCount} ${itemCount === 1 ? "item" : "items"}`}
        className="relative"
      >
        <ShoppingBag aria-hidden className="size-4" />
        {/* Hidden until hydrated, so the server-rendered header and the first
            client paint cannot disagree about the count. */}
        {isReady && itemCount > 0 && (
          <span className="grid min-w-5 place-items-center rounded-full bg-accent px-1.5 text-[11px] font-medium text-white tabular">
            {itemCount}
          </span>
        )}
      </Button>

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Your order"
        description={
          lines.length > 0 ? "Kept on this device until you place it." : undefined
        }
      >
        {lines.length === 0 ? (
          <EmptyState
            icon={ShoppingBag}
            title="Nothing selected yet"
            description="Choose something from the menu and it will collect here."
          />
        ) : (
          <div className="space-y-6">
            <ul className="divide-y divide-line">
              {lines.map((line) => (
                <li key={line.lineId} className="py-4 first:pt-0">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-medium text-ink">{line.name}</p>

                      {line.options.length > 0 && (
                        <p className="mt-0.5 text-xs text-ink-muted">
                          {line.options
                            .map(
                              (option) =>
                                `${option.name} ${formatPriceDelta(option.priceDeltaCents)}`,
                            )
                            .join(" · ")}
                        </p>
                      )}

                      {line.notes && (
                        <p className="mt-1 text-xs text-ink-muted italic">“{line.notes}”</p>
                      )}
                    </div>

                    <span className="shrink-0 text-sm text-ink-soft tabular">
                      {formatPrice(lineTotalCents(line))}
                    </span>
                  </div>

                  <div className="mt-3 flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label={`Decrease ${line.name}`}
                      onClick={() => setQuantity(line.lineId, line.quantity - 1)}
                    >
                      <Minus aria-hidden className="size-3.5" />
                    </Button>
                    <span className="w-7 text-center text-sm tabular">{line.quantity}</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label={`Increase ${line.name}`}
                      disabled={line.quantity >= 99}
                      onClick={() => setQuantity(line.lineId, line.quantity + 1)}
                    >
                      <Plus aria-hidden className="size-3.5" />
                    </Button>

                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label={`Remove ${line.name}`}
                      onClick={() => remove(line.lineId)}
                      className="ml-auto text-danger hover:bg-danger-soft hover:text-danger"
                    >
                      <Trash2 aria-hidden className="size-3.5" />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>

            <div className="border-t border-line pt-4">
              <div className="flex items-baseline justify-between">
                <span className="text-sm text-ink-muted">Subtotal</span>
                <span className="text-lg font-medium text-ink tabular">
                  {formatPrice(subtotalCents)}
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-ink-muted">
                The counter confirms the final total, including any tax, when the order is placed.
              </p>
            </div>

            <Link
              href="/checkout"
              onClick={() => setOpen(false)}
              className={buttonClasses("primary", "lg", "w-full")}
            >
              Checkout
            </Link>

            <div className="flex justify-between gap-2">
              <Button variant="ghost" size="sm" onClick={clear} className="text-ink-muted">
                Clear
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setOpen(false)}>
                Keep browsing
              </Button>
            </div>
          </div>
        )}
      </Dialog>
    </>
  );
}
