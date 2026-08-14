import { NextResponse } from "next/server";
import { registerSchema } from "@/lib/validation/register";
import { registerUser, EmailInUseError } from "@/lib/server/services/user-service";

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = registerSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: { message: "Invalid input", issues: parsed.error.issues } },
      { status: 400 },
    );
  }

  try {
    const user = await registerUser(parsed.data);
    return NextResponse.json(user, { status: 201 });
  } catch (error) {
    if (error instanceof EmailInUseError) {
      return NextResponse.json(
        { error: { message: error.message } },
        { status: 409 },
      );
    }
    throw error;
  }
}
