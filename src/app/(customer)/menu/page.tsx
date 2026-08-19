import type { Metadata } from "next";
import Image from "next/image";
import { UtensilsCrossed } from "lucide-react";
import { getPublicMenu } from "@/lib/server/services/menu-service";
import { CategoryNav } from "@/components/customer/category-nav";
import { EmptyState } from "@/components/ui/empty-state";
import { Ornament } from "@/components/ui/ornament";
import { MenuItemList } from "@/components/customer/menu-item-list";

const BANNER_IMAGE =
  "https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=2400&q=85";

export const metadata: Metadata = { title: "Menu" };

// No Request-time API (cookies/headers) is read here, so without this,
// Next.js would statically prerender this page at build time and bake
// in whatever the menu looked like then - admin changes wouldn't show
// up until the next deploy. Caching the menu is explicitly Phase 5's
// job (Redis, invalidated on mutation), not this.
export const dynamic = "force-dynamic";

export default async function MenuPage() {
  // Already filtered to isAvailable && !isArchived by the service, in one
  // query across categories, items and options.
  const categories = await getPublicMenu();
  const navCategories = categories.map(({ id, name }) => ({ id, name }));

  return (
    <>
      <section className="relative isolate flex min-h-[clamp(15rem,36vh,22rem)] items-center overflow-hidden">
        {/* Atmospheric only - the heading carries the meaning. */}
        <Image src={BANNER_IMAGE} alt="" fill priority sizes="100vw" className="object-cover" />
        <div aria-hidden className="absolute inset-0 bg-ink/70" />

        <div className="relative mx-auto w-full max-w-5xl px-6 py-14 text-center">
          <p className="eyebrow text-accent-line">The menu</p>
          <h1 className="mt-5 font-display text-[clamp(2rem,4vh_+_1.2vw,3.25rem)] leading-[1.1] text-balance text-white">
            Everything we are pouring today.
          </h1>
          <p className="mx-auto mt-4 max-w-lg text-[15px] leading-relaxed text-pretty text-white/80">
            Kept current by the counter. If it is on this page, it is available right now.
          </p>
        </div>
      </section>

      <CategoryNav categories={navCategories} />

      {categories.length === 0 ? (
        <div className="mx-auto max-w-5xl px-6 py-16 sm:py-20">
          <EmptyState
            icon={UtensilsCrossed}
            title="The menu is not up yet"
            description="Nothing has been added from the counter so far. Please check back shortly."
          />
        </div>
      ) : (
        categories.map((category, index) => (
          // Alternating full-bleed bands separate one section from the next
          // without a rule, and give a long menu a rhythm to scroll through.
          <section
            key={category.id}
            id={`category-${category.id}`}
            className={index % 2 === 1 ? "bg-canvas-sunk" : "bg-surface"}
          >
            <div className="mx-auto max-w-5xl px-6 py-16 sm:py-20">
              <div className="text-center">
                <h2 className="font-display text-3xl tracking-[0.08em] text-ink uppercase sm:text-4xl">
                  {category.name}
                </h2>
                <Ornament className="my-7" />
                <p className="mx-auto max-w-md text-sm text-ink-muted">
                  {category.menuItems.length}{" "}
                  {category.menuItems.length === 1 ? "item" : "items"} on the board right now
                </p>
              </div>

              {category.menuItems.length === 0 ? (
                <p className="mt-10 text-center text-sm text-ink-muted">
                  Nothing from this section is available right now.
                </p>
              ) : (
                // Mapped down to just what the client needs: passing the raw
                // Prisma rows would ship timestamps and flags into the browser
                // bundle for no reason.
                <MenuItemList
                  items={category.menuItems.map((item) => ({
                    id: item.id,
                    name: item.name,
                    description: item.description,
                    priceCents: item.priceCents,
                    imageUrl: item.imageUrl,
                    options: item.options.map((option) => ({
                      id: option.id,
                      name: option.name,
                      priceDeltaCents: option.priceDeltaCents,
                    })),
                  }))}
                />
              )}
            </div>
          </section>
        ))
      )}
    </>
  );
}
