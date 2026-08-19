import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";
import type { ProductQuery, ProductSort } from "@/lib/validation/product";
import type { CreateProductInput, UpdateProductInput } from "@/lib/validation/product-admin";

export const PRODUCTS_PER_PAGE = 9;

/**
 * Price sorts use `effectivePriceCents`, the denormalised column that already
 * holds `salePriceCents ?? priceCents` - so a discounted item sorts at the
 * price a customer actually pays, not its struck-through original.
 */
const ORDER_BY: Record<ProductSort, Prisma.ProductOrderByWithRelationInput[]> = {
  latest: [{ createdAt: "desc" }, { name: "asc" }],
  "price-asc": [{ effectivePriceCents: "asc" }, { name: "asc" }],
  "price-desc": [{ effectivePriceCents: "desc" }, { name: "asc" }],
  // Nulls last, so unrated products do not head the list.
  rating: [{ rating: { sort: "desc", nulls: "last" } }, { name: "asc" }],
};

export type ListProductsResult = Awaited<ReturnType<typeof listProducts>>;

export async function listProducts(query: ProductQuery) {
  const perPage = query.perPage ?? PRODUCTS_PER_PAGE;

  const where: Prisma.ProductWhereInput = {
    isArchived: false,
    ...(query.category ? { category: { slug: query.category } } : {}),
    ...(query.tag ? { tags: { some: { slug: query.tag } } } : {}),
    ...(query.q
      ? {
          OR: [
            { name: { contains: query.q, mode: "insensitive" } },
            { description: { contains: query.q, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  // Deliberately NOT wrapped in $transaction. Against Neon's connection pooler
  // a transaction needs a dedicated connection, and the shop page fires this
  // alongside three other queries via Promise.all - which reliably produced
  // "Unable to start a transaction in the given time". The only thing the
  // transaction bought was a count guaranteed to match the page, and for a
  // public catalogue the worst case is the total being one out for the
  // milliseconds between the two reads. Not worth a failure mode.
  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy: ORDER_BY[query.sort],
      include: { category: true, tags: true },
      skip: (query.page - 1) * perPage,
      take: perPage,
    }),
    prisma.product.count({ where }),
  ]);

  const pageCount = Math.max(1, Math.ceil(total / perPage));

  return {
    products,
    total,
    page: query.page,
    perPage,
    pageCount,
    // 1-based inclusive range, for "Showing 1-9 of 14 results".
    from: total === 0 ? 0 : (query.page - 1) * perPage + 1,
    to: Math.min(query.page * perPage, total),
  };
}

export function listProductCategories() {
  return prisma.productCategory.findMany({
    orderBy: { sortOrder: "asc" },
    include: { _count: { select: { products: { where: { isArchived: false } } } } },
  });
}

export function listProductTags() {
  return prisma.productTag.findMany({ orderBy: { name: "asc" } });
}

export class ProductNotFoundError extends Error {
  constructor() {
    super("Product not found");
    this.name = "ProductNotFoundError";
  }
}

export class ProductSlugTakenError extends Error {
  constructor() {
    super("Another product already uses that slug");
    this.name = "ProductSlugTakenError";
  }
}

export class ProductCategoryNotFoundError extends Error {
  constructor() {
    super("Product category not found");
    this.name = "ProductCategoryNotFoundError";
  }
}

export class ProductCategoryHasProductsError extends Error {
  constructor() {
    super("That category still has products — move or archive them first");
    this.name = "ProductCategoryHasProductsError";
  }
}

/**
 * THE invariant from schema.prisma, in the one place every write goes through:
 * `effectivePriceCents === salePriceCents ?? priceCents`.
 *
 * It is never accepted from input and never set by hand. Price sorting on the
 * shop reads this column, so if it drifts, a discounted item sorts at a price
 * nobody pays.
 */
function priceFields(priceCents: number, salePriceCents: number | null) {
  return {
    priceCents,
    salePriceCents,
    effectivePriceCents: salePriceCents ?? priceCents,
  };
}

/** Admin listing: unlike the storefront, this includes archived products. */
export function listAllProducts() {
  return prisma.product.findMany({
    orderBy: [{ isArchived: "asc" }, { name: "asc" }],
    include: { category: true, tags: true },
  });
}

export async function createProduct(input: CreateProductInput) {
  const category = await prisma.productCategory.findUnique({ where: { id: input.categoryId } });
  if (!category) throw new ProductCategoryNotFoundError();

  const existing = await prisma.product.findUnique({ where: { slug: input.slug } });
  if (existing) throw new ProductSlugTakenError();

  return prisma.product.create({
    data: {
      name: input.name,
      slug: input.slug,
      categoryId: input.categoryId,
      description: input.description,
      ...priceFields(input.priceCents, input.salePriceCents ?? null),
      imageUrl: input.imageUrl,
      isNew: input.isNew ?? false,
      status: input.soldOut ? "SOLD_OUT" : "ACTIVE",
      rating: input.rating ?? null,
      tags: input.tagIds?.length ? { connect: input.tagIds.map((id) => ({ id })) } : undefined,
    },
    include: { category: true, tags: true },
  });
}

export async function updateProduct(id: string, input: UpdateProductInput) {
  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) throw new ProductNotFoundError();

  if (input.slug && input.slug !== product.slug) {
    const clash = await prisma.product.findUnique({ where: { slug: input.slug } });
    if (clash) throw new ProductSlugTakenError();
  }

  if (input.categoryId) {
    const category = await prisma.productCategory.findUnique({ where: { id: input.categoryId } });
    if (!category) throw new ProductCategoryNotFoundError();
  }

  // Recompute from the merged values, not the patch alone: changing only
  // priceCents on a discounted product still has to refresh the derived column.
  const nextPrice = input.priceCents ?? product.priceCents;
  const nextSale =
    input.salePriceCents === undefined ? product.salePriceCents : input.salePriceCents;

  return prisma.product.update({
    where: { id },
    data: {
      name: input.name,
      slug: input.slug,
      categoryId: input.categoryId,
      description: input.description,
      ...priceFields(nextPrice, nextSale),
      imageUrl: input.imageUrl,
      isNew: input.isNew,
      isArchived: input.isArchived,
      rating: input.rating,
      status:
        input.soldOut === undefined ? undefined : input.soldOut ? "SOLD_OUT" : "ACTIVE",
      // `set` replaces the list outright; `connect` would only ever add.
      tags: input.tagIds ? { set: input.tagIds.map((tagId) => ({ id: tagId })) } : undefined,
    },
    include: { category: true, tags: true },
  });
}

export async function createProductCategory(input: {
  name: string;
  slug: string;
  sortOrder?: number;
}) {
  return prisma.productCategory.create({
    data: { name: input.name, slug: input.slug, sortOrder: input.sortOrder ?? 0 },
  });
}

export async function updateProductCategory(
  id: string,
  input: { name?: string; slug?: string; sortOrder?: number },
) {
  const category = await prisma.productCategory.findUnique({ where: { id } });
  if (!category) throw new ProductCategoryNotFoundError();

  return prisma.productCategory.update({ where: { id }, data: input });
}

export async function deleteProductCategory(id: string) {
  const category = await prisma.productCategory.findUnique({
    where: { id },
    include: { _count: { select: { products: true } } },
  });

  if (!category) throw new ProductCategoryNotFoundError();
  // Product.categoryId is onDelete: Restrict, so the database would reject this
  // anyway - catching it here turns a raw constraint error into a message an
  // operator can act on.
  if (category._count.products > 0) throw new ProductCategoryHasProductsError();

  await prisma.productCategory.delete({ where: { id } });
}

export function createProductTag(input: { name: string; slug: string }) {
  return prisma.productTag.create({ data: input });
}

export function listTopRatedProducts(limit = 3) {
  return prisma.product.findMany({
    where: { isArchived: false, rating: { not: null } },
    orderBy: [{ rating: "desc" }, { createdAt: "desc" }],
    take: limit,
  });
}
