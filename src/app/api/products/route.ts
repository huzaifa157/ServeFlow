import { NextResponse } from "next/server";
import { productQuerySchema } from "@/lib/validation/product";
import { createProductSchema } from "@/lib/validation/product-admin";
import {
  listProducts,
  createProduct,
  ProductCategoryNotFoundError,
  ProductSlugTakenError,
} from "@/lib/server/services/product-service";
import { requireRole } from "@/lib/server/guards";
import { authErrorResponse } from "@/lib/server/api-errors";

/**
 * Public catalogue, no auth - same shape as GET /api/menu.
 *
 * `page` and `sort` use Zod's `.catch()`, so a junk value falls back to the
 * default rather than 400-ing: a browsable listing should not break because
 * someone hand-edited the query string. `perPage` has no catch, so an
 * out-of-range value is a real 400.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const parsed = productQuerySchema.safeParse(Object.fromEntries(searchParams));

  if (!parsed.success) {
    return NextResponse.json(
      { error: { message: "Invalid query", issues: parsed.error.issues } },
      { status: 400 },
    );
  }

  const result = await listProducts(parsed.data);
  return NextResponse.json(result);
}

/** Catalogue writes are admin-only; the GET above stays public. */
export async function POST(request: Request) {
  try {
    await requireRole("ADMIN");
  } catch (error) {
    const response = authErrorResponse(error);
    if (response) return response;
    throw error;
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: { message: "Invalid JSON body" } }, { status: 400 });
  }

  const parsed = createProductSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: { message: "Invalid input", issues: parsed.error.issues } },
      { status: 400 },
    );
  }

  try {
    const product = await createProduct(parsed.data);
    return NextResponse.json(product, { status: 201 });
  } catch (error) {
    if (error instanceof ProductCategoryNotFoundError) {
      return NextResponse.json({ error: { message: error.message } }, { status: 404 });
    }
    if (error instanceof ProductSlugTakenError) {
      return NextResponse.json({ error: { message: error.message } }, { status: 409 });
    }
    throw error;
  }
}
