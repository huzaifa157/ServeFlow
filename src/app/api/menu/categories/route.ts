import { NextResponse } from "next/server";
import { createCategorySchema } from "@/lib/validation/menu";
import { createCategory } from "@/lib/server/services/menu-service";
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

  const body = await request.json();
  const parsed = createCategorySchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: { message: "Invalid input", issues: parsed.error.issues } },
      { status: 400 },
    );
  }

  const category = await createCategory(parsed.data);
  return NextResponse.json(category, { status: 201 });
}
