import type { BadgeTone } from "@/components/ui/badge";

type OrderStatusName =
  | "PLACED"
  | "CONFIRMED"
  | "PREPARING"
  | "READY"
  | "COMPLETED"
  | "CANCELLED";

/**
 * The statuses that appear as columns on the counter queue.
 *
 * `listActiveOrders()` already filters to exactly these, but that is a runtime
 * guarantee the type system cannot see - so the guard below re-establishes it
 * for the compiler instead of asserting with `as`, which would hide a genuine
 * mismatch if the service's filter ever changed.
 */
export const QUEUE_STATUSES = ["PLACED", "CONFIRMED", "PREPARING", "READY"] as const;

export type QueueStatus = (typeof QUEUE_STATUSES)[number];

export function isQueueStatus(status: string): status is QueueStatus {
  return (QUEUE_STATUSES as readonly string[]).includes(status);
}

/**
 * One mapping shared by the confirmation page, the order list and the staff
 * queue, so a status never reads as "Ready" in one place and "READY" in
 * another - or carries a different colour depending on the screen.
 */
export const ORDER_STATUS_DISPLAY: Record<
  OrderStatusName,
  { label: string; tone: BadgeTone; customerHint: string }
> = {
  PLACED: {
    label: "Placed",
    tone: "warn",
    customerHint: "We have your order and will confirm it shortly.",
  },
  CONFIRMED: { label: "Confirmed", tone: "info", customerHint: "Confirmed — it joins the queue." },
  PREPARING: { label: "Preparing", tone: "info", customerHint: "Being made now." },
  READY: { label: "Ready", tone: "success", customerHint: "Ready — collect it at the counter." },
  COMPLETED: { label: "Completed", tone: "neutral", customerHint: "Collected. Enjoy." },
  CANCELLED: { label: "Cancelled", tone: "danger", customerHint: "This order was cancelled." },
};

export const ORDER_TYPE_LABEL: Record<"DINE_IN" | "TAKEAWAY", string> = {
  DINE_IN: "Dine in",
  TAKEAWAY: "Takeaway",
};

/** "4 min ago" - enough precision for a counter queue. */
export function elapsedLabel(from: Date | string): string {
  const started = typeof from === "string" ? new Date(from) : from;
  const minutes = Math.max(0, Math.round((Date.now() - started.getTime()) / 60000));

  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min`;

  const hours = Math.floor(minutes / 60);
  return `${hours}h ${minutes % 60}m`;
}

/** Shape stored in OrderItem.selectedOptions (Json), narrowed for rendering. */
export type StoredOption = { id: string; name: string; priceDeltaCents: number };

export function readSelectedOptions(value: unknown): StoredOption[] {
  if (!Array.isArray(value)) return [];

  return value.flatMap((entry): StoredOption[] => {
    if (typeof entry !== "object" || entry === null) return [];
    const option = entry as Partial<StoredOption>;
    return typeof option.id === "string" &&
      typeof option.name === "string" &&
      typeof option.priceDeltaCents === "number"
      ? [{ id: option.id, name: option.name, priceDeltaCents: option.priceDeltaCents }]
      : [];
  });
}
