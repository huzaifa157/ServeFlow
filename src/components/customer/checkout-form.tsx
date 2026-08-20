"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShoppingBag } from "lucide-react";
import { Button, buttonClasses } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorNotice } from "@/components/ui/states";
import { useCart } from "@/components/customer/use-cart";
import { clearCart } from "@/lib/cart-store";
import { formatPrice, formatPriceDelta } from "@/lib/format";
import { lineTotalCents } from "@/lib/cart";
import { cn } from "@/lib/cn";

type Table = { id: string; number: number };
type OrderType = "DINE_IN" | "TAKEAWAY";

export function CheckoutForm({ tables }: { tables: Table[] }) {
  const router = useRouter();
  const { lines, subtotalCents, isReady } = useCart();

  const [type, setType] = useState<OrderType>("TAKEAWAY");
  const [tableId, setTableId] = useState(tables[0]?.id ?? "");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Generated once and reused for every retry of the SAME basket, so a
  // double-click, a flaky connection or an impatient refresh all resolve to one
  // order. Cleared only after a failure the user must act on, never on success.
  const idempotencyKey = useRef<string | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    idempotencyKey.current ??= crypto.randomUUID();

    // Ids, quantities and notes only. Every price is recomputed server-side -
    // see src/lib/server/services/order-service.ts.
    const response = await fetch("/api/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Idempotency-Key": idempotencyKey.current,
      },
      body: JSON.stringify({
        type,
        tableId: type === "DINE_IN" ? tableId : undefined,
        items: lines.map((line) => ({
          menuItemId: line.menuItemId,
          quantity: line.quantity,
          selectedOptionIds: line.options.map((option) => option.id),
          notes: line.notes,
        })),
      }),
    });

    if (!response.ok) {
      setIsSubmitting(false);
      const body = await response.json().catch(() => null);
      // The basket has changed meaning (an item went unavailable, the table
      // closed), so the next attempt is a genuinely different order and must
      // not replay the old key.
      if (response.status === 404 || response.status === 409) idempotencyKey.current = null;
      setError(body?.error?.message ?? "Could not place the order. Please try again.");
      return;
    }

    const order = await response.json();
    // Only clear once the order exists - clearing optimistically would lose the
    // basket if the request failed.
    clearCart();
    router.push(`/orders/${order.id}`);
  }

  if (isReady && lines.length === 0) {
    return (
      <EmptyState
        icon={ShoppingBag}
        title="Nothing to order yet"
        description="Add something from the menu and it will collect here."
        action={
          <Link href="/menu" className={buttonClasses("primary")}>
            View the menu
          </Link>
        }
      />
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <fieldset>
        <legend className="text-sm font-medium text-ink">How are you having it?</legend>
        <div className="mt-3 grid grid-cols-2 gap-3">
          {(["TAKEAWAY", "DINE_IN"] as const).map((option) => (
            <label
              key={option}
              className={cn(
                "cursor-pointer rounded-lg border px-4 py-3 text-center text-sm font-medium transition-colors",
                type === option
                  ? "border-accent-line bg-accent-soft text-ink"
                  : "border-line text-ink-muted hover:border-line-strong",
              )}
            >
              <input
                type="radio"
                name="order-type"
                value={option}
                checked={type === option}
                onChange={() => setType(option)}
                className="sr-only"
              />
              {option === "TAKEAWAY" ? "Takeaway" : "Dine in"}
            </label>
          ))}
        </div>
      </fieldset>

      {type === "DINE_IN" && (
        <fieldset>
          <legend className="text-sm font-medium text-ink">Which table?</legend>
          {tables.length === 0 ? (
            <p className="mt-3 text-sm text-danger">
              No tables are open at the moment — please choose takeaway.
            </p>
          ) : (
            <div className="mt-3 flex flex-wrap gap-2">
              {tables.map((table) => (
                <label
                  key={table.id}
                  className={cn(
                    "cursor-pointer rounded-md border px-4 py-2 text-sm transition-colors",
                    tableId === table.id
                      ? "border-accent-line bg-accent-soft text-ink"
                      : "border-line text-ink-muted hover:border-line-strong",
                  )}
                >
                  <input
                    type="radio"
                    name="table"
                    value={table.id}
                    checked={tableId === table.id}
                    onChange={() => setTableId(table.id)}
                    className="sr-only"
                  />
                  Table {table.number}
                </label>
              ))}
            </div>
          )}
        </fieldset>
      )}

      <section className="rounded-lg border border-line bg-surface p-5">
        <h2 className="text-sm font-medium text-ink">Your items</h2>
        <ul className="mt-4 divide-y divide-line">
          {lines.map((line) => (
            <li key={line.lineId} className="flex items-start justify-between gap-4 py-3">
              <div className="min-w-0">
                <p className="text-sm text-ink">
                  <span className="tabular">{line.quantity}×</span> {line.name}
                </p>
                {line.options.length > 0 && (
                  <p className="mt-0.5 text-xs text-ink-muted">
                    {line.options
                      .map((o) => `${o.name} ${formatPriceDelta(o.priceDeltaCents)}`)
                      .join(" · ")}
                  </p>
                )}
                {line.notes && (
                  <p className="mt-0.5 text-xs text-ink-muted italic">“{line.notes}”</p>
                )}
              </div>
              <span className="shrink-0 text-sm text-ink-soft tabular">
                {formatPrice(lineTotalCents(line))}
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-4 flex items-baseline justify-between border-t border-line pt-4">
          <span className="text-sm text-ink-muted">Subtotal</span>
          <span className="font-medium text-ink tabular">{formatPrice(subtotalCents)}</span>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-ink-muted">
          Shown for reference. The counter confirms the final total, including any tax, when the
          order is placed.
        </p>
      </section>

      {error && <ErrorNotice title="Could not place the order" description={error} />}

      <Button
        type="submit"
        size="lg"
        className="w-full"
        loading={isSubmitting}
        disabled={!isReady || lines.length === 0 || (type === "DINE_IN" && !tableId)}
      >
        {isSubmitting ? "Placing order…" : "Place order · pay at the counter"}
      </Button>
    </form>
  );
}
