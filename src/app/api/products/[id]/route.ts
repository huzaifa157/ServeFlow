import { NextResponse } from "next/server";
import { updateProductSchema } from "@/lib/validation/product-admin";
import {
  updateProduct,
  ProductNotFoundError,
  ProductSlugTakenError,
  ProductCategoryNotFoundError,
} from "@/lib/server/services/product-service";
import { requireRole } from "@/lib/server/guards";
import { authErrorResponse } from "@/lib/server/api-errors";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireRole("ADMIN");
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

  const parsed = updateProductSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: { message: "Invalid input", issues: parsed.error.issues } },
      { status: 400 },
    );
  }

  try {
    const product = await updateProduct(id, parsed.data);
    return NextResponse.json(product);
  } catch (error) {
    if (
      error instanceof ProductNotFoundError ||
      error instanceof ProductCategoryNotFoundError
    ) {
      return NextResponse.json({ error: { message: error.message } }, { status: 404 });
    }
    if (error instanceof ProductSlugTakenError) {
      return NextResponse.json({ error: { message: error.message } }, { status: 409 });
    }
    throw error;
  }
}
