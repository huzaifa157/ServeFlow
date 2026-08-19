import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { listActiveOrders } from "@/lib/server/services/order-service";
import { requireRole, UnauthorizedError, ForbiddenError } from "@/lib/server/guards";
import { OrderQueue, type QueueOrder } from "@/components/staff/order-queue";
import { isQueueStatus, readSelectedOptions, type QueueStatus } from "@/lib/order-display";

export const metadata: Metadata = { title: "Counter queue" };
export const dynamic = "force-dynamic";

export default async function StaffQueuePage() {
  try {
    await requireRole("STAFF", "ADMIN");
  } catch (error) {
    if (error instanceof UnauthorizedError || error instanceof ForbiddenError) {
      redirect("/login?callbackUrl=%2Fstaff");
    }
    throw error;
  }

  const orders = await listActiveOrders();

  // Mapped to a serialisable shape: Dates become ISO strings and the JSON
  // options column is narrowed here rather than in the client component.
  // The isQueueStatus filter is not redundant with listActiveOrders()'s where
  // clause - it is what lets the compiler agree the four queue columns cover
  // every order it receives.
  const queue: QueueOrder[] = orders
    // The predicate is written at element level, not as
    // `isQueueStatus(order.status)`: narrowing a property requires the guard to
    // describe the element, otherwise the filter returns the original type.
    .filter(
      (order): order is typeof order & { status: QueueStatus } => isQueueStatus(order.status),
    )
    .map((order) => ({
      id: order.id,
      orderNumber: order.orderNumber,
      status: order.status,
      type: order.type,
      tableNumber: order.table?.number ?? null,
      customerName: order.user?.name ?? order.user?.email ?? null,
      createdAt: order.createdAt.toISOString(),
      totalCents: order.totalCents,
      isPaid: order.payments.some((payment) => payment.status === "PAID"),
      items: order.items.map((item) => ({
        id: item.id,
        nameSnapshot: item.nameSnapshot,
        quantity: item.quantity,
        notes: item.notes,
        options: readSelectedOptions(item.selectedOptions).map((option) => option.name),
      })),
    }));

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">Counter queue</h1>
          <p className="mt-1 text-sm text-ink-muted">
            {queue.length === 0
              ? "Nothing waiting."
              : `${queue.length} order${queue.length === 1 ? "" : "s"} in progress`}
          </p>
        </div>
      </div>

      <OrderQueue orders={queue} />
    </div>
  );
}
