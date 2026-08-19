import { NextResponse } from "next/server";
import { updateTableSchema } from "@/lib/validation/table";
import { setTableActive, TableNotFoundError } from "@/lib/server/services/table-service";
import { requireRole } from "@/lib/server/guards";
import { authErrorResponse } from "@/lib/server/api-errors";

/**
 * Only `isActive` is mutable. Renumbering a table would rewrite what past
 * orders appear to have been served at, and there is no DELETE at all - see
 * the note on setTableActive.
 */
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

  const parsed = updateTableSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: { message: "Invalid input", issues: parsed.error.issues } },
      { status: 400 },
    );
  }

  try {
    const table = await setTableActive(id, parsed.data.isActive);
    return NextResponse.json(table);
  } catch (error) {
    if (error instanceof TableNotFoundError) {
      return NextResponse.json({ error: { message: error.message } }, { status: 404 });
    }
    throw error;
  }
}
