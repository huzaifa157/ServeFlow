import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { listActiveTables } from "@/lib/server/services/table-service";
import { CheckoutForm } from "@/components/customer/checkout-form";
import { Ornament } from "@/components/ui/ornament";

export const metadata: Metadata = { title: "Checkout" };
export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const session = await auth();

  // Ordering requires an account, so bounce through login and come straight
  // back rather than letting someone fill in a form they cannot submit.
  if (!session?.user) {
    redirect(`/login?callbackUrl=${encodeURIComponent("/checkout")}`);
  }

  const tables = await listActiveTables();

  return (
    <div className="mx-auto max-w-2xl px-6 py-14 sm:py-20">
      <div className="text-center">
        <p className="eyebrow text-accent">Checkout</p>
        <h1 className="mt-5 font-display text-4xl text-ink">Place your order</h1>
        <Ornament className="my-8" />
      </div>

      <CheckoutForm
        tables={tables.map((table) => ({ id: table.id, number: table.number }))}
      />
    </div>
  );
}
