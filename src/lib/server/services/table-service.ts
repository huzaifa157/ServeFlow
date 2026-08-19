import { prisma } from "@/lib/prisma";

export class TableNumberTakenError extends Error {
  constructor() {
    super("A table with that number already exists");
    this.name = "TableNumberTakenError";
  }
}

export class TableNotFoundError extends Error {
  constructor() {
    super("Table not found");
    this.name = "TableNotFoundError";
  }
}

/** Admin listing: includes inactive tables, unlike the checkout picker. */
export function listAllTables() {
  return prisma.table.findMany({
    orderBy: { number: "asc" },
    include: { _count: { select: { orders: true } } },
  });
}

/** Only these appear in the dine-in picker at checkout. */
export function listActiveTables() {
  return prisma.table.findMany({ where: { isActive: true }, orderBy: { number: "asc" } });
}

export async function createTable(number: number) {
  const existing = await prisma.table.findUnique({ where: { number } });
  if (existing) throw new TableNumberTakenError();

  return prisma.table.create({ data: { number } });
}

/**
 * Tables are deactivated, never deleted.
 *
 * Order.tableId is `onDelete: SetNull`, so deleting a table would silently
 * detach it from every past order and lose which table they were served at.
 * Deactivating removes it from the checkout picker while keeping that history.
 */
export async function setTableActive(id: string, isActive: boolean) {
  const table = await prisma.table.findUnique({ where: { id } });
  if (!table) throw new TableNotFoundError();

  return prisma.table.update({ where: { id }, data: { isActive } });
}
