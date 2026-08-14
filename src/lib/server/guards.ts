import { auth } from "@/auth";
import type { Role } from "@/generated/prisma/enums";

export class UnauthorizedError extends Error {
  constructor() {
    super("Unauthorized");
    this.name = "UnauthorizedError";
  }
}

export class ForbiddenError extends Error {
  constructor() {
    super("Forbidden");
    this.name = "ForbiddenError";
  }
}

export async function requireRole(...allowed: Role[]) {
  const session = await auth();

  if (!session?.user) {
    throw new UnauthorizedError();
  }

  if (!allowed.includes(session.user.role)) {
    throw new ForbiddenError();
  }

  return session;
}
