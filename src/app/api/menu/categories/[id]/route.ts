import { NextResponse } from "next/server";
import { updateCategorySchema } from "@/lib/validation/menu";
import {
  updateCategory,
  deleteCategory,
  CategoryNotFoundError,
  CategoryHasMenuItemsError,
} from "@/lib/server/services/menu-service";
import { requireRole } from "@/lib/server/guards";
import { authErrorResponse } from "@/lib/server/api-errors";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await requireRole("ADMIN");
  } catch (error) {
    const response = authErrorResponse(error);
    if (response) return response;
    throw error;
  }

  const { id } = await params;
  const body = await request.json();
  const parsed = updateCategorySchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: { message: "Invalid input", issues: parsed.error.issues } },
      { status: 400 },
    );
  }

  try {
    const category = await updateCategory(id, parsed.data);
    return NextResponse.json(category);
  } catch (error) {
    if (error instanceof CategoryNotFoundError) {
      return NextResponse.json({ error: { message: error.message } }, { status: 404 });
    }
    throw error;
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await requireRole("ADMIN");
  } catch (error) {
    const response = authErrorResponse(error);
    if (response) return response;
    throw error;
  }

  const { id } = await params;

  try {
    await deleteCategory(id);
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    if (error instanceof CategoryNotFoundError) {
      return NextResponse.json({ error: { message: error.message } }, { status: 404 });
    }
    if (error instanceof CategoryHasMenuItemsError) {
      return NextResponse.json({ error: { message: error.message } }, { status: 409 });
    }
    throw error;
  }
}
