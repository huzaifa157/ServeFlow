import { NextResponse } from "next/server";
import { updateMenuItemSchema } from "@/lib/validation/menu";
import {
  updateMenuItem,
  MenuItemNotFoundError,
  CategoryNotFoundError,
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
  const parsed = updateMenuItemSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: { message: "Invalid input", issues: parsed.error.issues } },
      { status: 400 },
    );
  }

  try {
    const item = await updateMenuItem(id, parsed.data);
    return NextResponse.json(item);
  } catch (error) {
    if (error instanceof MenuItemNotFoundError) {
      return NextResponse.json({ error: { message: error.message } }, { status: 404 });
    }
    if (error instanceof CategoryNotFoundError) {
      return NextResponse.json({ error: { message: error.message } }, { status: 404 });
    }
    throw error;
  }
}
