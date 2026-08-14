import { NextResponse } from "next/server";
import { UnauthorizedError, ForbiddenError } from "@/lib/server/guards";

/**
 * Maps the auth guard's errors to their HTTP responses. Returns null for
 * anything else so the caller can rethrow unrecognized errors rather than
 * swallowing them.
 */
export function authErrorResponse(error: unknown): NextResponse | null {
  if (error instanceof UnauthorizedError) {
    return NextResponse.json({ error: { message: error.message } }, { status: 401 });
  }
  if (error instanceof ForbiddenError) {
    return NextResponse.json({ error: { message: error.message } }, { status: 403 });
  }
  return null;
}
