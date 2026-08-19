import { z } from "zod";

/**
 * Note what is absent: there is no price field anywhere in this schema. The
 * client sends what it wants, never what it costs - Zod strips unknown keys,
 * so a smuggled `priceCents` is discarded rather than trusted, and the service
 * recomputes every figure from the database.
 */
const orderItemInputSchema = z.object({
  menuItemId: z.string().min(1),
  quantity: z.number().int().positive().max(99),
  selectedOptionIds: z.array(z.string().min(1)).optional(),
  notes: z.string().min(1).max(500).optional(),
});

export const createOrderSchema = z
  .object({
    type: z.enum(["DINE_IN", "TAKEAWAY"]),
    tableId: z.string().min(1).optional(),
    items: z.array(orderItemInputSchema).min(1).max(50),
  })
  .refine((order) => order.type !== "DINE_IN" || Boolean(order.tableId), {
    message: "Choose a table for dine-in orders",
    path: ["tableId"],
  });

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type OrderItemInput = z.infer<typeof orderItemInputSchema>;

export const ORDER_STATUSES = [
  "PLACED",
  "CONFIRMED",
  "PREPARING",
  "READY",
  "COMPLETED",
  "CANCELLED",
] as const;

export const updateOrderStatusSchema = z.object({
  status: z.enum(ORDER_STATUSES),
});

export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>;
