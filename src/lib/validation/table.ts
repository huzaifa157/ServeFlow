import { z } from "zod";

export const createTableSchema = z.object({
  // Table.number is @unique, and a table numbered 0 or -3 is a data-entry slip
  // rather than a real table.
  number: z.number().int().positive().max(999),
});

export const updateTableSchema = z.object({
  isActive: z.boolean(),
});

export type CreateTableInput = z.infer<typeof createTableSchema>;
export type UpdateTableInput = z.infer<typeof updateTableSchema>;
