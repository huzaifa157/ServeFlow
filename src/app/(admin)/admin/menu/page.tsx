import { redirect } from "next/navigation";
import { listCategories, listMenuItems } from "@/lib/server/services/menu-service";
import { requireRole, UnauthorizedError, ForbiddenError } from "@/lib/server/guards";
import { CreateCategoryForm } from "./create-category-form";
import { CreateMenuItemForm } from "./create-menu-item-form";

export default async function AdminMenuPage() {
  try {
    await requireRole("ADMIN");
  } catch (error) {
    if (error instanceof UnauthorizedError || error instanceof ForbiddenError) {
      redirect("/login");
    }
    throw error;
  }

  const [categories, items] = await Promise.all([listCategories(), listMenuItems()]);

  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <h1 className="mb-8 text-3xl font-semibold">Menu Management</h1>

      <section className="mb-12">
        <h2 className="mb-4 text-xl font-medium">Categories</h2>
        <table className="mb-6 w-full text-left text-sm">
          <thead>
            <tr className="border-b border-zinc-300">
              <th className="py-2">Name</th>
              <th className="py-2">Sort Order</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((category) => (
              <tr key={category.id} className="border-b border-zinc-100">
                <td className="py-2">{category.name}</td>
                <td className="py-2">{category.sortOrder}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <CreateCategoryForm />
      </section>

      <section>
        <h2 className="mb-4 text-xl font-medium">Menu Items</h2>
        <table className="mb-6 w-full text-left text-sm">
          <thead>
            <tr className="border-b border-zinc-300">
              <th className="py-2">Name</th>
              <th className="py-2">Category</th>
              <th className="py-2">Price</th>
              <th className="py-2">Available</th>
              <th className="py-2">Archived</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id} className="border-b border-zinc-100">
                <td className="py-2">{item.name}</td>
                <td className="py-2">{item.category.name}</td>
                <td className="py-2">Rs. {(item.priceCents / 100).toFixed(2)}</td>
                <td className="py-2">{item.isAvailable ? "Yes" : "No"}</td>
                <td className="py-2">{item.isArchived ? "Yes" : "No"}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <CreateMenuItemForm categories={categories} />
      </section>
    </main>
  );
}
