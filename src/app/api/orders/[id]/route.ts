import { NextResponse } from "next/server";
import { getOrderById, OrderNotFoundError } from "@/lib/server/services/order-service";
import { requireRole } from "@/lib/server/guards";
import { authErrorResponse } from "@/lib/server/api-errors";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  let session;
  try {
    session = await requireRole("CUSTOMER", "STAFF", "ADMIN");
  } catch (error) {
    const response = authErrorResponse(error);
    if (response) return response;
    throw error;
  }

  const { id } = await params;

  try {
    const order = await getOrderById(id, { id: session.user.id, role: session.user.role });
    return NextResponse.json(order);
  } catch (error) {
    if (error instanceof OrderNotFoundError) {
      return NextResponse.json({ error: { message: error.message } }, { status: 404 });
    }
    throw error;
  }
}
