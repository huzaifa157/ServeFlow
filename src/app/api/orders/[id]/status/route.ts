import { NextResponse } from "next/server";
import { updateOrderStatusSchema } from "@/lib/validation/order";
import {
  updateOrderStatus,
  OrderNotFoundError,
  InvalidStatusTransitionError,
  PaymentRequiredError,
} from "@/lib/server/services/order-service";
import { requireRole } from "@/lib/server/guards";
import { authErrorResponse } from "@/lib/server/api-errors";

/** Advancing an order is staff work - customers cannot move their own order along. */
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  let session;
  try {
    session = await requireRole("STAFF", "ADMIN");
  } catch (error) {
    const response = authErrorResponse(error);
    if (response) return response;
    throw error;
  }

  const { id } = await params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: { message: "Invalid JSON body" } }, { status: 400 });
  }

  const parsed = updateOrderStatusSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: { message: "Invalid input", issues: parsed.error.issues } },
      { status: 400 },
    );
  }

  try {
    const order = await updateOrderStatus(id, parsed.data.status, session.user.id);
    return NextResponse.json(order);
  } catch (error) {
    if (error instanceof OrderNotFoundError) {
      return NextResponse.json({ error: { message: error.message } }, { status: 404 });
    }
    if (error instanceof InvalidStatusTransitionError || error instanceof PaymentRequiredError) {
      // 409: the request is well-formed, it just conflicts with the order's
      // current state - an illegal jump, or an unpaid order being completed.
      return NextResponse.json({ error: { message: error.message } }, { status: 409 });
    }
    throw error;
  }
}
