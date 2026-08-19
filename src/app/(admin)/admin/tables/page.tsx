import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { listAllTables } from "@/lib/server/services/table-service";
import { requireRole, UnauthorizedError, ForbiddenError } from "@/lib/server/guards";
import { PageHeader } from "@/components/admin/page-header";
import { TableManager } from "@/components/admin/table-manager";

export const metadata: Metadata = { title: "Tables" };
export const dynamic = "force-dynamic";

export default async function AdminTablesPage() {
  try {
    await requireRole("ADMIN");
  } catch (error) {
    if (error instanceof UnauthorizedError || error instanceof ForbiddenError) {
      redirect("/login?callbackUrl=%2Fadmin%2Ftables");
    }
    throw error;
  }

  const tables = await listAllTables();

  return (
    <>
      <PageHeader
        title="Tables"
        description="Which tables customers can choose when ordering dine-in"
      />

      <div className="mx-auto max-w-6xl px-6 py-8">
        <TableManager
          tables={tables.map((table) => ({
            id: table.id,
            number: table.number,
            isActive: table.isActive,
            _count: table._count,
          }))}
        />
      </div>
    </>
  );
}
