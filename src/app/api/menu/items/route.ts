import { NextResponse } from "next/server";
import { createMenuItemSchema } from "@/lib/validation/menu";
import {
  createMenuItem,
  listMenuItems,
  CategoryNotFoundError,
} from "@/lib/server/services/menu-service";
import { requireRole } from "@/lib/server/guards";
import { authErrorResponse } from "@/lib/server/api-errors";

export async function GET() {
  try {
    await requireRole("ADMIN");
  } catch (error) {
    const response = authErrorResponse(error);
    if (response) return response;
    throw error;
  }

  const items = await listMenuItems();
  return NextResponse.json(items);
}

export async function POST(request: Request) {
  try {
    await requireRole("ADMIN");
  } catch (error) {
    const response = authErrorResponse(error);
    if (response) return response;
    throw error;
  }

  const body = await request.json();
  const parsed = createMenuItemSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: { message: "Invalid input", issues: parsed.error.issues } },
      { status: 400 },
    );
  }

  try {
    const item = await createMenuItem(parsed.data);
    return NextResponse.json(item, { status: 201 });
  } catch (error) {
    if (error instanceof CategoryNotFoundError) {
      return NextResponse.json({ error: { message: error.message } }, { status: 404 });
    }
    throw error;
  }
}
