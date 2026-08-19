import { NextResponse } from "next/server";
import { updateProductCategorySchema } from "@/lib/validation/product-admin";
import {
  updateProductCategory,
  deleteProductCategory,
  ProductCategoryNotFoundError,
  ProductCategoryHasProductsError,
} from "@/lib/server/services/product-service";
import { requireRole } from "@/lib/server/guards";
import { authErrorResponse } from "@/lib/server/api-errors";

async function guard() {
  try {
    await requireRole("ADMIN");
    return null;
  } catch (error) {
    const response = authErrorResponse(error);
    if (response) return response;
    throw error;
  }
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await guard();
  if (denied) return denied;

  const { id } = await params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: { message: "Invalid JSON body" } }, { status: 400 });
  }

  const parsed = updateProductCategorySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: { message: "Invalid input", issues: parsed.error.issues } },
      { status: 400 },
    );
  }

  try {
    const category = await updateProductCategory(id, parsed.data);
    return NextResponse.json(category);
  } catch (error) {
    if (error instanceof ProductCategoryNotFoundError) {
      return NextResponse.json({ error: { message: error.message } }, { status: 404 });
    }
    throw error;
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await guard();
  if (denied) return denied;

  const { id } = await params;

  try {
    await deleteProductCategory(id);
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    if (error instanceof ProductCategoryNotFoundError) {
      return NextResponse.json({ error: { message: error.message } }, { status: 404 });
    }
    if (error instanceof ProductCategoryHasProductsError) {
      return NextResponse.json({ error: { message: error.message } }, { status: 409 });
    }
    throw error;
  }
}
