import { NextResponse } from "next/server";
import { createOrderSchema } from "@/lib/validation/order";
import {
  createOrder,
  listOrdersForUser,
  listActiveOrders,
  MenuItemNotFoundError,
  MenuItemUnavailableError,
  InvalidOptionError,
  TableNotFoundError,
} from "@/lib/server/services/order-service";
import { requireRole } from "@/lib/server/guards";
import { authErrorResponse } from "@/lib/server/api-errors";

export async function POST(request: Request) {
  let session;
  try {
    session = await requireRole("CUSTOMER", "STAFF", "ADMIN");
  } catch (error) {
    const response = authErrorResponse(error);
    if (response) return response;
    throw error;
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    // A malformed body is the caller's mistake, not a server fault - without
    // this guard response.json() throws and surfaces as a 500.
    return NextResponse.json({ error: { message: "Invalid JSON body" } }, { status: 400 });
  }

  const parsed = createOrderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: { message: "Invalid input", issues: parsed.error.issues } },
      { status: 400 },
    );
  }

  // Stripe-style: the key travels as a header, not in the body, so it is not
  // part of the payload the schema validates or the service prices.
  const idempotencyKey = request.headers.get("Idempotency-Key")?.trim() || undefined;
  if (idempotencyKey && idempotencyKey.length > 200) {
    return NextResponse.json(
      { error: { message: "Idempotency-Key is too long" } },
      { status: 400 },
    );
  }

  try {
    const { order, replayed } = await createOrder(session.user.id, parsed.data, idempotencyKey);
    // 200 on replay, 201 only when something was actually created - a caller
    // retrying can tell whether its first attempt got through.
    return NextResponse.json(order, { status: replayed ? 200 : 201 });
  } catch (error) {
    if (error instanceof MenuItemNotFoundError || error instanceof TableNotFoundError) {
      return NextResponse.json({ error: { message: error.message } }, { status: 404 });
    }
    if (error instanceof MenuItemUnavailableError) {
      return NextResponse.json({ error: { message: error.message } }, { status: 409 });
    }
    if (error instanceof InvalidOptionError) {
      return NextResponse.json({ error: { message: error.message } }, { status: 400 });
    }
    throw error;
  }
}

export async function GET() {
  let session;
  try {
    session = await requireRole("CUSTOMER", "STAFF", "ADMIN");
  } catch (error) {
    const response = authErrorResponse(error);
    if (response) return response;
    throw error;
  }

  const orders =
    session.user.role === "CUSTOMER"
      ? await listOrdersForUser(session.user.id)
      : await listActiveOrders();

  return NextResponse.json(orders);
}
