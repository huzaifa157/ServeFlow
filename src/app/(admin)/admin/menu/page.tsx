import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { listCategories, listMenuItems } from "@/lib/server/services/menu-service";
import { requireRole, UnauthorizedError, ForbiddenError } from "@/lib/server/guards";
import { PageHeader } from "@/components/admin/page-header";
import { CategoryManager } from "@/components/admin/category-manager";
import { MenuItemManager } from "@/components/admin/menu-item-manager";

export const metadata: Metadata = { title: "Menu management" };

export default async function AdminMenuPage() {
  // Authorisation lives here, not in the layout: layouts do not re-run on
  // every navigation, so they are the wrong place to gate access.
  try {
    await requireRole("ADMIN");
  } catch (error) {
    if (error instanceof UnauthorizedError || error instanceof ForbiddenError) {
      redirect("/login");
    }
    throw error;
  }

  const [categories, items] = await Promise.all([listCategories(), listMenuItems()]);

  // Counted here rather than in the service so the service layer stays
  // untouched this phase. Counts every item including archived ones, which is
  // exactly what deleteCategory()'s guard checks - so the number shown is the
  // number that blocks a delete.
  const countsByCategory = new Map<string, number>();
  for (const item of items) {
    countsByCategory.set(item.categoryId, (countsByCategory.get(item.categoryId) ?? 0) + 1);
  }

  const categoriesWithCounts = categories.map((category) => ({
    ...category,
    _count: { menuItems: countsByCategory.get(category.id) ?? 0 },
  }));

  const availableCount = items.filter((item) => item.isAvailable && !item.isArchived).length;

  return (
    <>
      <PageHeader
        title="Menu management"
        description={`${items.length} items across ${categories.length} categories · ${availableCount} live on the customer menu`}
      />

      <div className="mx-auto max-w-6xl px-6 py-8">
        <CategoryManager categories={categoriesWithCounts} />
        <MenuItemManager items={items} categories={categories} />
      </div>
    </>
  );
}
