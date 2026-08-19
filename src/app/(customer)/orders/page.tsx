import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronRight, Inbox } from "lucide-react";
import { auth } from "@/auth";
import { listOrdersForUser } from "@/lib/server/services/order-service";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { buttonClasses } from "@/components/ui/button";
import { formatPrice } from "@/lib/format";
import { ORDER_STATUS_DISPLAY, ORDER_TYPE_LABEL } from "@/lib/order-display";

export const metadata: Metadata = { title: "Your orders" };
export const dynamic = "force-dynamic";

export default async function OrdersPage() {
  const session = await auth();
  if (!session?.user) {
    redirect(`/login?callbackUrl=${encodeURIComponent("/orders")}`);
  }

  const orders = await listOrdersForUser(session.user.id);

  return (
    <div className="mx-auto max-w-2xl px-6 py-14 sm:py-20">
      <h1 className="font-display text-4xl text-ink">Your orders</h1>

      {orders.length === 0 ? (
        <EmptyState
          className="mt-10"
          icon={Inbox}
          title="No orders yet"
          description="Anything you order will show up here."
          action={
            <Link href="/menu" className={buttonClasses("primary")}>
              View the menu
            </Link>
          }
        />
      ) : (
        <ul className="mt-10 space-y-3">
          {orders.map((order) => {
            const status = ORDER_STATUS_DISPLAY[order.status];
            const itemCount = order.items.reduce((total, item) => total + item.quantity, 0);

            return (
              <li key={order.id}>
                <Link
                  href={`/orders/${order.id}`}
                  className="flex items-center gap-4 rounded-lg border border-line bg-surface p-4 transition-colors hover:bg-surface-hover"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium text-ink tabular">#{order.orderNumber}</span>
                      <Badge tone={status.tone}>{status.label}</Badge>
                    </div>
                    <p className="mt-1 text-sm text-ink-muted">
                      {ORDER_TYPE_LABEL[order.type]}
                      {order.table ? ` · Table ${order.table.number}` : ""} · {itemCount}{" "}
                      {itemCount === 1 ? "item" : "items"} ·{" "}
                      {order.createdAt.toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "short",
                      })}
                    </p>
                  </div>

                  <span className="shrink-0 text-sm text-ink-soft tabular">
                    {formatPrice(order.totalCents)}
                  </span>
                  <ChevronRight aria-hidden className="size-4 shrink-0 text-ink-muted" />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
