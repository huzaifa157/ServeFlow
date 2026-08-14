import { getPublicMenu } from "@/lib/server/services/menu-service";

// No Request-time API (cookies/headers) is read here, so without this,
// Next.js would statically prerender this page at build time and bake
// in whatever the menu looked like then - admin changes wouldn't show
// up until the next deploy. Caching the menu is explicitly Phase 5's
// job (Redis, invalidated on mutation), not this.
export const dynamic = "force-dynamic";

export default async function MenuPage() {
  const categories = await getPublicMenu();

  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <h1 className="mb-8 text-3xl font-semibold">Menu</h1>

      {categories.length === 0 && <p>No menu available yet.</p>}

      {categories.map((category) => (
        <section key={category.id} className="mb-10">
          <h2 className="mb-4 text-xl font-medium">{category.name}</h2>

          {category.menuItems.length === 0 && (
            <p className="text-sm text-zinc-500">No items available right now.</p>
          )}

          <ul className="space-y-4">
            {category.menuItems.map((item) => (
              <li
                key={item.id}
                className="flex items-start justify-between gap-4 border-b border-zinc-200 pb-3"
              >
                <div>
                  <p className="font-medium">{item.name}</p>
                  {item.description && (
                    <p className="text-sm text-zinc-500">{item.description}</p>
                  )}
                  {item.options.length > 0 && (
                    <p className="text-sm text-zinc-500">
                      {item.options
                        .map(
                          (option) =>
                            `${option.name} (+Rs. ${(option.priceDeltaCents / 100).toFixed(2)})`,
                        )
                        .join(", ")}
                    </p>
                  )}
                </div>
                <p className="whitespace-nowrap font-medium">
                  Rs. {(item.priceCents / 100).toFixed(2)}
                </p>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
