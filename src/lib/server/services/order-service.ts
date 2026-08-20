import { randomUUID } from "node:crypto";
import { prisma } from "@/lib/prisma";
import type { OrderStatus, Role } from "@/generated/prisma/enums";
import type { CreateOrderInput, OrderItemInput } from "@/lib/validation/order";

/**
 * Tax rate in basis points (1300 = 13%). Read once at module load and validated
 * here, the same fail-fast treatment src/lib/prisma.ts gives DATABASE_URL - a
 * silently-missing tax rate would quietly undercharge every order.
 */
const TAX_RATE_BPS = (() => {
  const raw = process.env.TAX_RATE_BPS;
  if (raw === undefined) throw new Error("TAX_RATE_BPS is not set");

  const parsed = Number(raw);
  if (!Number.isInteger(parsed) || parsed < 0) {
    throw new Error(`TAX_RATE_BPS must be a non-negative integer, got "${raw}"`);
  }
  return parsed;
})();

export class MenuItemNotFoundError extends Error {
  constructor(public readonly ids: string[]) {
    super("One or more items are no longer on the menu");
    this.name = "MenuItemNotFoundError";
  }
}

export class MenuItemUnavailableError extends Error {
  constructor(public readonly names: string[]) {
    super(`Not available right now: ${names.join(", ")}`);
    this.name = "MenuItemUnavailableError";
  }
}

export class InvalidOptionError extends Error {
  constructor() {
    super("An add-on does not belong to the item it was sent with");
    this.name = "InvalidOptionError";
  }
}

export class TableNotFoundError extends Error {
  constructor() {
    super("That table is not available");
    this.name = "TableNotFoundError";
  }
}

export class OrderNotFoundError extends Error {
  constructor() {
    super("Order not found");
    this.name = "OrderNotFoundError";
  }
}

export class InvalidStatusTransitionError extends Error {
  constructor(from: OrderStatus, to: OrderStatus) {
    super(`An order cannot go from ${from} to ${to}`);
    this.name = "InvalidStatusTransitionError";
  }
}

export class PaymentRequiredError extends Error {
  constructor() {
    super("Take payment before completing this order");
    this.name = "PaymentRequiredError";
  }
}

export class PaymentAlreadySettledError extends Error {
  constructor() {
    super("This order has no payment left to settle");
    this.name = "PaymentAlreadySettledError";
  }
}

/** Explicit rather than implied: terminal states lead nowhere. */
const ALLOWED_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PLACED: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PREPARING", "CANCELLED"],
  PREPARING: ["READY", "CANCELLED"],
  READY: ["COMPLETED"],
  COMPLETED: [],
  CANCELLED: [],
};

export type OrderViewer = { id: string; role: Role };

type PricedLine = {
  menuItemId: string;
  nameSnapshot: string;
  unitPriceCentsSnapshot: number;
  quantity: number;
  selectedOptions: { id: string; name: string; priceDeltaCents: number }[];
  notes?: string;
};

/**
 * Prices every line from the database. The caller's input contributes ids,
 * quantities and notes only - never money.
 */
async function priceLines(items: OrderItemInput[]): Promise<PricedLine[]> {
  const uniqueIds = [...new Set(items.map((item) => item.menuItemId))];

  // Deliberately NOT filtered on isAvailable/isArchived: filtering here would
  // make a withdrawn item indistinguishable from one that never existed, and
  // the caller deserves different answers (404 vs 409).
  const menuItems = await prisma.menuItem.findMany({
    where: { id: { in: uniqueIds } },
    include: { options: true },
  });

  const byId = new Map(menuItems.map((item) => [item.id, item]));

  const missing = uniqueIds.filter((id) => !byId.has(id));
  if (missing.length > 0) throw new MenuItemNotFoundError(missing);

  const unavailable = menuItems.filter((item) => !item.isAvailable || item.isArchived);
  if (unavailable.length > 0) {
    throw new MenuItemUnavailableError(unavailable.map((item) => item.name));
  }

  return items.map((line) => {
    const menuItem = byId.get(line.menuItemId)!;
    const requested = line.selectedOptionIds ?? [];

    // Resolved against THIS item's options: an id borrowed from another item
    // would otherwise apply a price delta that does not belong to it.
    const selectedOptions = requested.map((optionId) => {
      const option = menuItem.options.find((candidate) => candidate.id === optionId);
      if (!option) throw new InvalidOptionError();
      return { id: option.id, name: option.name, priceDeltaCents: option.priceDeltaCents };
    });

    const unitPriceCentsSnapshot = selectedOptions.reduce(
      (total, option) => total + option.priceDeltaCents,
      menuItem.priceCents,
    );

    return {
      menuItemId: menuItem.id,
      nameSnapshot: menuItem.name,
      unitPriceCentsSnapshot,
      quantity: line.quantity,
      selectedOptions,
      notes: line.notes,
    };
  });
}

/**
 * Creates an order, or returns the existing one when the same
 * `idempotencyKey` has already been used.
 *
 * The check below is a fast path, not the guarantee. Two requests carrying the
 * same key can both pass it, so the real protection is the @unique index on
 * Order.idempotencyKey: one insert wins, the loser catches Prisma's P2002 and
 * is served the winner's order. A check-then-insert alone would still double
 * up under a genuine double-click.
 */
export async function createOrder(
  userId: string,
  input: CreateOrderInput,
  idempotencyKey?: string,
) {
  if (idempotencyKey) {
    const replay = await prisma.order.findUnique({
      where: { idempotencyKey },
      include: ORDER_DETAIL_INCLUDE,
    });
    if (replay) return { order: replay, replayed: true as const };
  }

  const lines = await priceLines(input.items);

  let tableId: string | null = null;
  if (input.type === "DINE_IN") {
    const table = await prisma.table.findUnique({ where: { id: input.tableId! } });
    if (!table || !table.isActive) throw new TableNotFoundError();
    tableId = table.id;
  }

  const subtotalCents = lines.reduce(
    (total, line) => total + line.unitPriceCentsSnapshot * line.quantity,
    0,
  );
  const taxCents = Math.round((subtotalCents * TAX_RATE_BPS) / 10000);
  const totalCents = subtotalCents + taxCents;

  // A single nested create. Prisma runs nested writes in one transaction
  // already, so wrapping this in $transaction would only add a dedicated
  // connection - which is exactly what fails against a pooled Postgres.
  const create = () =>
    prisma.order.create({
      data: {
        idempotencyKey: idempotencyKey ?? null,
        userId,
        tableId,
        type: input.type,
        status: "PLACED",
        subtotalCents,
        taxCents,
        totalCents,
        items: {
          create: lines.map((line) => ({
            menuItemId: line.menuItemId,
            nameSnapshot: line.nameSnapshot,
            unitPriceCentsSnapshot: line.unitPriceCentsSnapshot,
            quantity: line.quantity,
            selectedOptions: line.selectedOptions,
            notes: line.notes,
          })),
        },
        statusHistory: { create: { status: "PLACED", changedByUserId: userId } },
        payments: {
          create: {
            provider: "CASH",
            // Unique per attempt; the column is @unique, and a shared reference
            // would collide the moment two orders are placed in the same second.
            merchantTxnRef:
              `SF-${Date.now().toString(36)}-${randomUUID().slice(0, 8)}`.toUpperCase(),
            amountCents: totalCents,
            status: "PENDING",
          },
        },
      },
      include: ORDER_DETAIL_INCLUDE,
    });

  try {
    return { order: await create(), replayed: false as const };
  } catch (error) {
    // P2002 = unique constraint violation. With a key in play that means a
    // concurrent request won the race, so serve its order rather than failing:
    // the caller asked for one order and there is exactly one.
    if (idempotencyKey && isUniqueViolation(error)) {
      const winner = await prisma.order.findUnique({
        where: { idempotencyKey },
        include: ORDER_DETAIL_INCLUDE,
      });
      if (winner) return { order: winner, replayed: true as const };
    }
    throw error;
  }
}

function isUniqueViolation(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === "P2002"
  );
}

const ORDER_DETAIL_INCLUDE = {
  items: true,
  table: true,
  payments: true,
  statusHistory: { orderBy: { changedAt: "asc" } },
} as const;

export async function getOrderById(id: string, viewer: OrderViewer) {
  const order = await prisma.order.findUnique({ where: { id }, include: ORDER_DETAIL_INCLUDE });

  // A customer looking at someone else's order gets "not found", not
  // "forbidden": a 403 would confirm the id exists and turn this endpoint into
  // a way to enumerate orders.
  if (!order || (viewer.role === "CUSTOMER" && order.userId !== viewer.id)) {
    throw new OrderNotFoundError();
  }

  return order;
}

export function listOrdersForUser(userId: string) {
  return prisma.order.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: { items: true, table: true },
    take: 25,
  });
}

/** The queue: everything not yet finished or cancelled. */
export function listActiveOrders() {
  return prisma.order.findMany({
    where: { status: { in: ["PLACED", "CONFIRMED", "PREPARING", "READY"] } },
    orderBy: { createdAt: "asc" },
    include: {
      items: true,
      table: true,
      // The queue needs payment state: staff cannot complete an unpaid order,
      // so the card has to show whether the money has been taken.
      payments: true,
      user: { select: { name: true, email: true } },
    },
  });
}

/** Not yet money in the till. */
const OPEN_PAYMENT_STATUSES = ["INITIATED", "PENDING"] as const;

export async function updateOrderStatus(
  orderId: string,
  next: OrderStatus,
  staffUserId: string,
) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { payments: true },
  });
  if (!order) throw new OrderNotFoundError();

  if (!ALLOWED_TRANSITIONS[order.status].includes(next)) {
    throw new InvalidStatusTransitionError(order.status, next);
  }

  // An order cannot be handed over unpaid. Without this the payment row sits
  // at PENDING forever and the till never reconciles against the orders.
  if (next === "COMPLETED" && !order.payments.some((payment) => payment.status === "PAID")) {
    throw new PaymentRequiredError();
  }

  return prisma.order.update({
    where: { id: orderId },
    data: {
      status: next,
      statusHistory: { create: { status: next, changedByUserId: staffUserId } },
      // Cancelling an order must close its outstanding payment too, or the
      // cancelled order still reads as money owed.
      ...(next === "CANCELLED"
        ? {
            payments: {
              updateMany: {
                where: { status: { in: [...OPEN_PAYMENT_STATUSES] } },
                data: { status: "CANCELLED", completedAt: new Date() },
              },
            },
          }
        : {}),
    },
    include: ORDER_DETAIL_INCLUDE,
  });
}

/**
 * Settles the cash taken at the counter.
 *
 * PaymentTransaction has no "taken by" column, so the staff member is not
 * recorded against the payment itself - the order's status history is the
 * audit trail. Adding that field would need a migration.
 */
export async function markOrderPaid(orderId: string) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { payments: true },
  });
  if (!order) throw new OrderNotFoundError();

  const open = order.payments.find((payment) =>
    (OPEN_PAYMENT_STATUSES as readonly string[]).includes(payment.status),
  );
  // Covers both "already paid" and "cancelled" - either way there is nothing
  // left to settle, and silently succeeding would hide a double-charge.
  if (!open) throw new PaymentAlreadySettledError();

  await prisma.paymentTransaction.update({
    where: { id: open.id },
    data: { status: "PAID", completedAt: new Date() },
  });

  return prisma.order.findUnique({ where: { id: orderId }, include: ORDER_DETAIL_INCLUDE });
}
