import { NextResponse } from "next/server";
import { getPublicMenu } from "@/lib/server/services/menu-service";

export async function GET() {
  const categories = await getPublicMenu();
  return NextResponse.json(categories);
}
