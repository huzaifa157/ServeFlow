"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Banknote, Check, Inbox, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorNotice } from "@/components/ui/states";
import { sendJson } from "@/lib/api-client";
import { formatPrice } from "@/lib/format";
import {
  ORDER_STATUS_DISPLAY,
  ORDER_TYPE_LABEL,
  QUEUE_STATUSES,
  elapsedLabel,
  type QueueStatus,
} from "@/lib/order-display";
import { cn } from "@/lib/cn";

export type QueueOrder = {
  id: string;
  orderNumber: number;
  status: QueueStatus;
  type: "DINE_IN" | "TAKEAWAY";
  tableNumber: number | null;
  customerName: string | null;
  createdAt: string;
  totalCents: number;
  isPaid: boolean;
  items: {
    id: string;
    nameSnapshot: string;
    quantity: number;
    notes: string | null;
    options: string[];
  }[];
};

/** Mirrors the service's transition map - the server is still the authority. */
const NEXT_STATUS: Record<QueueStatus, { status: string; label: string }> = {
  PLACED: { status: "CONFIRMED", label: "Confirm" },
  CONFIRMED: { status: "PREPARING", label: "Start" },
  PREPARING: { status: "READY", label: "Ready" },
  READY: { status: "COMPLETED", label: "Collected" },
};

const COLUMNS = QUEUE_STATUSES;

const REFRESH_MS = 15000;

export function OrderQueue({ orders }: { orders: QueueOrder[] }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Poll for new orders, but only while the tab is actually being looked at -
  // a queue screen left open overnight should not keep hitting the database.
  useEffect(() => {
    const tick = () => {
      if (document.visibilityState === "visible") router.refresh();
    };
    const id = window.setInterval(tick, REFRESH_MS);
    document.addEventListener("visibilitychange", tick);

    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [router]);

  async function advance(order: QueueOrder, status: string) {
    setBusyId(order.id);
    setError(null);
    const message = await sendJson(`/api/orders/${order.id}/status`, "PATCH", { status });
    setBusyId(null);

    if (message) {
      setError(message);
      return;
    }
    router.refresh();
  }

  async function takePayment(order: QueueOrder) {
    setBusyId(order.id);
    setError(null);
    const message = await sendJson(`/api/orders/${order.id}/payment`, "PATCH");
    setBusyId(null);

    if (message) {
      setError(message);
      return;
    }
    router.refresh();
  }

  if (orders.length === 0) {
    return (
      <EmptyState
        icon={Inbox}
        title="Nothing waiting"
        description="New orders appear here as they come in."
      />
    );
  }

  return (
    <>
      {error && <ErrorNotice className="mb-4" title="Could not update the order" description={error} />}

      <div className="grid gap-4 lg:grid-cols-4">
        {COLUMNS.map((column) => {
          const columnOrders = orders.filter((order) => order.status === column);
          const display = ORDER_STATUS_DISPLAY[column];

          return (
            <section key={column} aria-labelledby={`col-${column}`}>
              <div className="mb-3 flex items-center justify-between">
                <h2
                  id={`col-${column}`}
                  className="text-xs font-medium tracking-[0.14em] text-ink-muted uppercase"
                >
                  {display.label}
                </h2>
                <span className="text-xs text-ink-muted tabular">{columnOrders.length}</span>
              </div>

              <ul className="space-y-3">
                {columnOrders.map((order) => (
                  <li
                    key={order.id}
                    className={cn(
                      "rounded-lg border border-line bg-surface p-4 transition-opacity",
                      busyId === order.id && "opacity-60",
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-medium text-ink tabular">#{order.orderNumber}</span>
                      <span className="text-xs text-ink-muted">{elapsedLabel(order.createdAt)}</span>
                    </div>

                    <p className="mt-1 text-xs text-ink-muted">
                      {ORDER_TYPE_LABEL[order.type]}
                      {order.tableNumber !== null ? ` · Table ${order.tableNumber}` : ""}
                    </p>

                    <ul className="mt-3 space-y-1.5">
                      {order.items.map((item) => (
                        <li key={item.id} className="text-sm text-ink">
                          <span className="tabular">{item.quantity}×</span> {item.nameSnapshot}
                          {item.options.length > 0 && (
                            <span className="block text-xs text-ink-muted">
                              {item.options.join(" · ")}
                            </span>
                          )}
                          {item.notes && (
                            // Kitchen notes get emphasis: missing one is the
                            // difference between a right and a wrong order.
                            <span className="mt-0.5 block text-xs font-medium text-warn">
                              {item.notes}
                            </span>
                          )}
                        </li>
                      ))}
                    </ul>

                    <div className="mt-3 flex items-center justify-between gap-2 border-t border-line pt-3">
                      <span className="text-xs text-ink-muted tabular">
                        {formatPrice(order.totalCents)}
                      </span>
                      <Badge tone={order.isPaid ? "success" : "warn"}>
                        {order.isPaid ? "Paid" : "Unpaid"}
                      </Badge>
                    </div>

                    {!order.isPaid && (
                      <Button
                        variant="secondary"
                        size="sm"
                        className="mt-3 w-full"
                        disabled={busyId === order.id}
                        onClick={() => takePayment(order)}
                      >
                        <Banknote aria-hidden className="size-4" />
                        Take payment
                      </Button>
                    )}

                    <div className="mt-3 flex gap-2">
                      <Button
                        size="sm"
                        className="flex-1"
                        // The server refuses to complete an unpaid order; the
                        // button says so up front rather than letting staff
                        // click into a 409.
                        disabled={
                          busyId === order.id || (order.status === "READY" && !order.isPaid)
                        }
                        title={
                          order.status === "READY" && !order.isPaid
                            ? "Take payment before completing"
                            : undefined
                        }
                        onClick={() => advance(order, NEXT_STATUS[order.status].status)}
                      >
                        <Check aria-hidden className="size-4" />
                        {NEXT_STATUS[order.status].label}
                      </Button>

                      {/* READY has no cancel: the drink is already made. */}
                      {order.status !== "READY" && (
                        <Button
                          variant="danger"
                          size="sm"
                          aria-label={`Cancel order ${order.orderNumber}`}
                          disabled={busyId === order.id}
                          onClick={() => advance(order, "CANCELLED")}
                        >
                          <X aria-hidden className="size-4" />
                        </Button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </>
  );
}
