import { NextResponse } from "next/server";
import { createProductCategorySchema } from "@/lib/validation/product-admin";
import { createProductCategory } from "@/lib/server/services/product-service";
import { requireRole } from "@/lib/server/guards";
import { authErrorResponse } from "@/lib/server/api-errors";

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

  const parsed = createProductCategorySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: { message: "Invalid input", issues: parsed.error.issues } },
      { status: 400 },
    );
  }

  try {
    const category = await createProductCategory(parsed.data);
    return NextResponse.json(category, { status: 201 });
  } catch {
    // slug is @unique; a duplicate is the only realistic failure here.
    return NextResponse.json(
      { error: { message: "A category with that slug already exists" } },
      { status: 409 },
    );
  }
}
