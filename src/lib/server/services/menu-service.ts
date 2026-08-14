import { prisma } from "@/lib/prisma";
import type {
  CreateCategoryInput,
  UpdateCategoryInput,
  CreateMenuItemInput,
  UpdateMenuItemInput,
} from "@/lib/validation/menu";

export class CategoryNotFoundError extends Error {
  constructor() {
    super("Category not found");
    this.name = "CategoryNotFoundError";
  }
}

export class CategoryHasMenuItemsError extends Error {
  constructor() {
    super("Category still has menu items - reassign or archive them first");
    this.name = "CategoryHasMenuItemsError";
  }
}

export class MenuItemNotFoundError extends Error {
  constructor() {
    super("Menu item not found");
    this.name = "MenuItemNotFoundError";
  }
}

export async function getPublicMenu() {
  return prisma.category.findMany({
    orderBy: { sortOrder: "asc" },
    include: {
      menuItems: {
        where: { isAvailable: true, isArchived: false },
        include: { options: true },
        orderBy: { name: "asc" },
      },
    },
  });
}

export async function listCategories() {
  return prisma.category.findMany({ orderBy: { sortOrder: "asc" } });
}

export async function listMenuItems() {
  return prisma.menuItem.findMany({
    include: { category: true, options: true },
    orderBy: { name: "asc" },
  });
}

export async function createCategory(input: CreateCategoryInput) {
  return prisma.category.create({
    data: { name: input.name, sortOrder: input.sortOrder ?? 0 },
  });
}

export async function updateCategory(id: string, input: UpdateCategoryInput) {
  const existing = await prisma.category.findUnique({ where: { id } });
  if (!existing) {
    throw new CategoryNotFoundError();
  }

  return prisma.category.update({ where: { id }, data: input });
}

export async function deleteCategory(id: string) {
  const category = await prisma.category.findUnique({
    where: { id },
    include: { _count: { select: { menuItems: true } } },
  });

  if (!category) {
    throw new CategoryNotFoundError();
  }
  if (category._count.menuItems > 0) {
    throw new CategoryHasMenuItemsError();
  }

  await prisma.category.delete({ where: { id } });
}

export async function createMenuItem(input: CreateMenuItemInput) {
  const category = await prisma.category.findUnique({
    where: { id: input.categoryId },
  });
  if (!category) {
    throw new CategoryNotFoundError();
  }

  return prisma.menuItem.create({
    data: {
      categoryId: input.categoryId,
      name: input.name,
      description: input.description,
      priceCents: input.priceCents,
      imageUrl: input.imageUrl,
      options: input.options ? { create: input.options } : undefined,
    },
    include: { options: true },
  });
}

export async function updateMenuItem(id: string, input: UpdateMenuItemInput) {
  const existing = await prisma.menuItem.findUnique({ where: { id } });
  if (!existing) {
    throw new MenuItemNotFoundError();
  }

  if (input.categoryId) {
    const category = await prisma.category.findUnique({
      where: { id: input.categoryId },
    });
    if (!category) {
      throw new CategoryNotFoundError();
    }
  }

  return prisma.menuItem.update({ where: { id }, data: input });
}
