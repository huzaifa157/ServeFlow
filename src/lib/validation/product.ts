import { z } from "zod";

export const PRODUCT_SORTS = ["latest", "price-asc", "price-desc", "rating"] as const;

export const PRODUCT_SORT_LABELS: Record<(typeof PRODUCT_SORTS)[number], string> = {
  latest: "Latest",
  "price-asc": "Price: low to high",
  "price-desc": "Price: high to low",
  rating: "Top rated",
};

export const productQuerySchema = z.object({
  // coerce because these arrive as strings from the URL.
  page: z.coerce.number().int().positive().catch(1),
  // Capped: an uncapped perPage is a trivial way to make the server read the
  // whole table on every request.
  perPage: z.coerce.number().int().positive().max(24).optional(),
  sort: z.enum(PRODUCT_SORTS).catch("latest"),
  category: z.string().min(1).optional(),
  tag: z.string().min(1).optional(),
  q: z.string().min(1).max(80).optional(),
});

export type ProductQuery = z.infer<typeof productQuerySchema>;
export type ProductSort = (typeof PRODUCT_SORTS)[number];
