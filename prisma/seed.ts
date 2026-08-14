import bcrypt from "bcryptjs";
import { prisma } from "../src/lib/prisma";

// Demo login for all three seeded accounts - local/sandbox only.
const DEMO_PASSWORD = "password123";

async function main() {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 12);

  await prisma.user.upsert({
    where: { email: "customer@serveflow.dev" },
    update: {},
    create: {
      email: "customer@serveflow.dev",
      name: "Demo Customer",
      passwordHash,
      role: "CUSTOMER",
    },
  });

  await prisma.user.upsert({
    where: { email: "staff@serveflow.dev" },
    update: {},
    create: {
      email: "staff@serveflow.dev",
      name: "Demo Staff",
      passwordHash,
      role: "STAFF",
    },
  });

  await prisma.user.upsert({
    where: { email: "admin@serveflow.dev" },
    update: {},
    create: {
      email: "admin@serveflow.dev",
      name: "Demo Admin",
      passwordHash,
      role: "ADMIN",
    },
  });

  const coffee = await prisma.category.upsert({
    where: { id: "seed-category-coffee" },
    update: {},
    create: { id: "seed-category-coffee", name: "Coffee", sortOrder: 1 },
  });

  const pastries = await prisma.category.upsert({
    where: { id: "seed-category-pastries" },
    update: {},
    create: { id: "seed-category-pastries", name: "Pastries", sortOrder: 2 },
  });

  await prisma.menuItem.upsert({
    where: { id: "seed-item-latte" },
    update: {},
    create: {
      id: "seed-item-latte",
      categoryId: coffee.id,
      name: "Latte",
      description: "Espresso with steamed milk",
      priceCents: 450,
    },
  });

  await prisma.menuItem.upsert({
    where: { id: "seed-item-americano" },
    update: {},
    create: {
      id: "seed-item-americano",
      categoryId: coffee.id,
      name: "Americano",
      description: "Espresso with hot water",
      priceCents: 350,
    },
  });

  await prisma.menuItem.upsert({
    where: { id: "seed-item-croissant" },
    update: {},
    create: {
      id: "seed-item-croissant",
      categoryId: pastries.id,
      name: "Croissant",
      description: "Butter croissant",
      priceCents: 300,
    },
  });

  await prisma.table.upsert({
    where: { number: 1 },
    update: {},
    create: { number: 1 },
  });

  await prisma.table.upsert({
    where: { number: 2 },
    update: {},
    create: { number: 2 },
  });

  console.log("Seed complete. Demo login password for all seeded users:", DEMO_PASSWORD);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
