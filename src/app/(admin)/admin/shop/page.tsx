import type { Metadata } from "next";
import { redirect } from "next/navigation";
import {
  listAllProducts,
  listProductCategories,
  listProductTags,
} from "@/lib/server/services/product-service";
import { requireRole, UnauthorizedError, ForbiddenError } from "@/lib/server/guards";
import { PageHeader } from "@/components/admin/page-header";
import { ProductManager } from "@/components/admin/product-manager";
import { ProductTaxonomyManager } from "@/components/admin/product-taxonomy-manager";

export const metadata: Metadata = { title: "Shop management" };
export const dynamic = "force-dynamic";

export default async function AdminShopPage() {
  // Authorisation lives here, not in the layout: layouts do not re-run on
  // every navigation.
  try {
    await requireRole("ADMIN");
  } catch (error) {
    if (error instanceof UnauthorizedError || error instanceof ForbiddenError) {
      redirect("/login?callbackUrl=%2Fadmin%2Fshop");
    }
    throw error;
  }

  const [products, categories, tags] = await Promise.all([
    listAllProducts(),
    listProductCategories(),
    listProductTags(),
  ]);

  const liveCount = products.filter((product) => !product.isArchived).length;
  const onSale = products.filter(
    (product) => !product.isArchived && product.salePriceCents !== null,
  ).length;

  return (
    <>
      <PageHeader
        title="Shop management"
        description={`${products.length} products · ${liveCount} live · ${onSale} on sale`}
      />

      <div className="mx-auto max-w-6xl px-6 py-8">
        <ProductTaxonomyManager
          categories={categories.map((category) => ({
            id: category.id,
            name: category.name,
            slug: category.slug,
            _count: category._count,
          }))}
          tags={tags}
        />

        <ProductManager
          products={products.map((product) => ({
            id: product.id,
            name: product.name,
            slug: product.slug,
            description: product.description,
            categoryId: product.categoryId,
            priceCents: product.priceCents,
            salePriceCents: product.salePriceCents,
            effectivePriceCents: product.effectivePriceCents,
            imageUrl: product.imageUrl,
            isNew: product.isNew,
            status: product.status,
            rating: product.rating,
            isArchived: product.isArchived,
            category: { id: product.category.id, name: product.category.name },
            tags: product.tags.map((tag) => ({ id: tag.id, name: tag.name })),
            tagIds: product.tags.map((tag) => tag.id),
          }))}
          categories={categories.map((category) => ({ id: category.id, name: category.name }))}
          tags={tags.map((tag) => ({ id: tag.id, name: tag.name }))}
        />
      </div>
    </>
  );
}
