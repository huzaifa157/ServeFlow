import { z } from "zod";

/**
 * Note what is NOT here: `effectivePriceCents`. It is derived, never supplied -
 * the service computes it from priceCents/salePriceCents on every write. If it
 * were accepted from input, a caller could make an item sort at one price and
 * sell at another.
 */
const slug = z
  .string()
  .min(1)
  .max(80)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens");

export const createProductSchema = z
  .object({
    name: z.string().min(1).max(120),
    slug,
    categoryId: z.string().min(1),
    description: z.string().min(1).max(500).optional(),
    priceCents: z.number().int().positive(),
    salePriceCents: z.number().int().positive().nullable().optional(),
    imageUrl: z.url().optional(),
    isNew: z.boolean().optional(),
    soldOut: z.boolean().optional(),
    rating: z.number().int().min(1).max(5).nullable().optional(),
    tagIds: z.array(z.string().min(1)).optional(),
  })
  .refine(
    (product) =>
      product.salePriceCents === null ||
      product.salePriceCents === undefined ||
      product.salePriceCents < product.priceCents,
    {
      // A "sale" price at or above the normal price would render as a
      // strikethrough that makes the item look more expensive.
      message: "The sale price must be lower than the normal price",
      path: ["salePriceCents"],
    },
  );

export type CreateProductInput = z.infer<typeof createProductSchema>;

// Same shape, all optional, with the same cross-field rule applied only when
// both prices are present in the patch.
export const updateProductSchema = z
  .object({
    name: z.string().min(1).max(120).optional(),
    slug: slug.optional(),
    categoryId: z.string().min(1).optional(),
    description: z.string().min(1).max(500).optional(),
    priceCents: z.number().int().positive().optional(),
    salePriceCents: z.number().int().positive().nullable().optional(),
    imageUrl: z.url().optional(),
    isNew: z.boolean().optional(),
    soldOut: z.boolean().optional(),
    isArchived: z.boolean().optional(),
    rating: z.number().int().min(1).max(5).nullable().optional(),
    tagIds: z.array(z.string().min(1)).optional(),
  })
  .refine(
    (product) =>
      product.salePriceCents === null ||
      product.salePriceCents === undefined ||
      product.priceCents === undefined ||
      product.salePriceCents < product.priceCents,
    {
      message: "The sale price must be lower than the normal price",
      path: ["salePriceCents"],
    },
  );

export type UpdateProductInput = z.infer<typeof updateProductSchema>;

export const createProductCategorySchema = z.object({
  name: z.string().min(1).max(80),
  slug,
  sortOrder: z.number().int().optional(),
});

export const updateProductCategorySchema = createProductCategorySchema.partial();

export const createProductTagSchema = z.object({
  name: z.string().min(1).max(40),
  slug,
});
