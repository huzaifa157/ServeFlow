import { NextResponse } from "next/server";
import {
  markOrderPaid,
  OrderNotFoundError,
  PaymentAlreadySettledError,
} from "@/lib/server/services/order-service";
import { requireRole } from "@/lib/server/guards";
import { authErrorResponse } from "@/lib/server/api-errors";

/**
 * Settles the cash payment. Staff-only: a customer marking their own order paid
 * would be exactly the hole this endpoint exists to close.
 *
 * No body - there is one open payment per order and the amount was fixed when
 * the order was created, so there is nothing for the caller to supply.
 */
export async function PATCH(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireRole("STAFF", "ADMIN");
  } catch (error) {
    const response = authErrorResponse(error);
    if (response) return response;
    throw error;
  }

  const { id } = await params;

  try {
    const order = await markOrderPaid(id);
    return NextResponse.json(order);
  } catch (error) {
    if (error instanceof OrderNotFoundError) {
      return NextResponse.json({ error: { message: error.message } }, { status: 404 });
    }
    if (error instanceof PaymentAlreadySettledError) {
      return NextResponse.json({ error: { message: error.message } }, { status: 409 });
    }
    throw error;
  }
}
