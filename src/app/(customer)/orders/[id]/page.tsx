import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { getOrderById, OrderNotFoundError } from "@/lib/server/services/order-service";
import { Badge } from "@/components/ui/badge";
import { buttonClasses } from "@/components/ui/button";
import { formatPrice, formatPriceDelta } from "@/lib/format";
import {
  ORDER_STATUS_DISPLAY,
  ORDER_TYPE_LABEL,
  readSelectedOptions,
} from "@/lib/order-display";

export const metadata: Metadata = { title: "Your order" };
export const dynamic = "force-dynamic";

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  const { id } = await params;

  if (!session?.user) {
    redirect(`/login?callbackUrl=${encodeURIComponent(`/orders/${id}`)}`);
  }

  let order;
  try {
    order = await getOrderById(id, { id: session.user.id, role: session.user.role });
  } catch (error) {
    // The service already refuses to distinguish "someone else's order" from
    // "no such order", so a 404 page is the correct outcome for both.
    if (error instanceof OrderNotFoundError) notFound();
    throw error;
  }

  const status = ORDER_STATUS_DISPLAY[order.status];

  return (
    <div className="mx-auto max-w-2xl px-6 py-14 sm:py-20">
      <div className="text-center">
        <p className="eyebrow text-accent">Order #{order.orderNumber}</p>
        <h1 className="mt-5 font-display text-4xl text-ink">Thank you</h1>
        <div className="mt-6 flex justify-center">
          <Badge tone={status.tone}>{status.label}</Badge>
        </div>
        <p className="mt-4 text-ink-muted">{status.customerHint}</p>
      </div>

      <dl className="mt-10 grid grid-cols-2 gap-4 rounded-lg border border-line bg-surface p-5 text-sm">
        <div>
          <dt className="text-ink-muted">Type</dt>
          <dd className="mt-1 text-ink">{ORDER_TYPE_LABEL[order.type]}</dd>
        </div>
        {order.table && (
          <div>
            <dt className="text-ink-muted">Table</dt>
            <dd className="mt-1 text-ink tabular">{order.table.number}</dd>
          </div>
        )}
        <div>
          <dt className="text-ink-muted">Placed</dt>
          <dd className="mt-1 text-ink">
            {order.createdAt.toLocaleString("en-GB", {
              day: "numeric",
              month: "short",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </dd>
        </div>
        <div>
          <dt className="text-ink-muted">Payment</dt>
          <dd className="mt-1 text-ink">Cash, at the counter</dd>
        </div>
      </dl>

      <section className="mt-8 rounded-lg border border-line bg-surface p-5">
        <h2 className="text-sm font-medium text-ink">Items</h2>

        <ul className="mt-4 divide-y divide-line">
          {order.items.map((item) => {
            const options = readSelectedOptions(item.selectedOptions);
            return (
              <li key={item.id} className="flex items-start justify-between gap-4 py-3">
                <div className="min-w-0">
                  {/* Snapshots, not live menu data: this is what was ordered, at
                      the price charged, even if the item has since changed. */}
                  <p className="text-sm text-ink">
                    <span className="tabular">{item.quantity}×</span> {item.nameSnapshot}
                  </p>
                  {options.length > 0 && (
                    <p className="mt-0.5 text-xs text-ink-muted">
                      {options
                        .map((o) => `${o.name} ${formatPriceDelta(o.priceDeltaCents)}`)
                        .join(" · ")}
                    </p>
                  )}
                  {item.notes && (
                    <p className="mt-0.5 text-xs text-ink-muted italic">“{item.notes}”</p>
                  )}
                </div>
                <span className="shrink-0 text-sm text-ink-soft tabular">
                  {formatPrice(item.unitPriceCentsSnapshot * item.quantity)}
                </span>
              </li>
            );
          })}
        </ul>

        <dl className="mt-4 space-y-2 border-t border-line pt-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-ink-muted">Subtotal</dt>
            <dd className="text-ink-soft tabular">{formatPrice(order.subtotalCents)}</dd>
          </div>
          {order.taxCents > 0 && (
            <div className="flex justify-between">
              <dt className="text-ink-muted">Tax</dt>
              <dd className="text-ink-soft tabular">{formatPrice(order.taxCents)}</dd>
            </div>
          )}
          <div className="flex justify-between border-t border-line pt-2">
            <dt className="font-medium text-ink">Total</dt>
            <dd className="text-lg font-medium text-ink tabular">
              {formatPrice(order.totalCents)}
            </dd>
          </div>
        </dl>
      </section>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/menu" className={buttonClasses("secondary")}>
          Back to the menu
        </Link>
        <Link href="/orders" className={buttonClasses("ghost")}>
          Your orders
        </Link>
      </div>
    </div>
  );
}
