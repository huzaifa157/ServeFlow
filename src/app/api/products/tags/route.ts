import { NextResponse } from "next/server";
import { createProductTagSchema } from "@/lib/validation/product-admin";
import { createProductTag } from "@/lib/server/services/product-service";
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

  const parsed = createProductTagSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: { message: "Invalid input", issues: parsed.error.issues } },
      { status: 400 },
    );
  }

  try {
    const tag = await createProductTag(parsed.data);
    return NextResponse.json(tag, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: { message: "A tag with that slug already exists" } },
      { status: 409 },
    );
  }
}
