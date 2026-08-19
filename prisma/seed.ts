import bcrypt from "bcryptjs";
import { prisma } from "../src/lib/prisma";

// Demo login for all three seeded accounts - local/sandbox only.
const DEMO_PASSWORD = "password123";

// 600 rather than 400: menu items render in a 128px frame, which is 256px on a
// 2x display, and the extra headroom keeps them crisp on 3x phones.
//
// crop=entropy matters more than it looks. A square crop of a portrait photo
// defaults to the centre, which on a tall shot of a cup on a table lands on the
// table - entropy picks the busiest region, which is the subject.
const IMAGE = (id: string, size = 600) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&crop=entropy&w=${size}&h=${size}&q=80`;

type SeedOption = { name: string; priceDeltaCents: number };

type SeedItem = {
  id: string;
  name: string;
  description: string;
  priceCents: number;
  imageUrl: string;
  options?: SeedOption[];
};

type SeedCategory = {
  id: string;
  name: string;
  sortOrder: number;
  items: SeedItem[];
};

/**
 * Demo menu. Every image is a verified Unsplash photo, square-cropped at the
 * source so the round thumbnails on /menu do not have to crop again.
 */
const MENU: SeedCategory[] = [
  {
    id: "seed-category-coffee",
    name: "Coffee",
    sortOrder: 1,
    items: [
      {
        id: "seed-item-espresso",
        name: "Espresso",
        description: "A double shot, pulled short",
        priceCents: 250,
        imageUrl: IMAGE("1596952954288-16862d37405b"),
        options: [{ name: "Extra shot", priceDeltaCents: 80 }],
      },
      {
        id: "seed-item-americano",
        name: "Americano",
        description: "Espresso with hot water",
        priceCents: 350,
        imageUrl: IMAGE("1514432324607-a09d9b4aefdd"),
        options: [{ name: "Large", priceDeltaCents: 60 }],
      },
      {
        id: "seed-item-latte",
        name: "Latte",
        description: "Espresso with steamed milk",
        priceCents: 450,
        imageUrl: IMAGE("1534778101976-62847782c213"),
        options: [
          { name: "Oat milk", priceDeltaCents: 50 },
          { name: "Large", priceDeltaCents: 75 },
        ],
      },
      {
        id: "seed-item-cappuccino",
        name: "Cappuccino",
        description: "Equal parts espresso, milk and foam",
        priceCents: 430,
        imageUrl: IMAGE("1572442388796-11668a67e53d"),
        options: [{ name: "Oat milk", priceDeltaCents: 50 }],
      },
      {
        id: "seed-item-flat-white",
        name: "Flat White",
        description: "Ristretto with velvet microfoam",
        priceCents: 440,
        imageUrl: IMAGE("1503481766315-7a586b20f66d"),
      },
      {
        id: "seed-item-mocha",
        name: "Mocha",
        description: "Espresso, dark chocolate and steamed milk",
        priceCents: 480,
        imageUrl: IMAGE("1517256064527-09c73fc73e38"),
      },
    ],
  },
  {
    id: "seed-category-cold",
    name: "Cold Drinks",
    sortOrder: 2,
    items: [
      {
        id: "seed-item-cold-brew",
        name: "Cold Brew",
        description: "Steeped eighteen hours, served over ice",
        priceCents: 420,
        imageUrl: IMAGE("1559496417-e7f25cb247f3"),
        options: [{ name: "Splash of milk", priceDeltaCents: 0 }],
      },
      {
        id: "seed-item-iced-latte",
        name: "Iced Latte",
        description: "Espresso and cold milk over ice",
        priceCents: 460,
        imageUrl: IMAGE("1517701550927-30cf4ba1dba5"),
        options: [{ name: "Oat milk", priceDeltaCents: 50 }],
      },
      {
        id: "seed-item-iced-americano",
        name: "Iced Americano",
        description: "Espresso, cold water, plenty of ice",
        priceCents: 380,
        imageUrl: IMAGE("1461023058943-07fcbe16d735"),
      },
      {
        id: "seed-item-orange-juice",
        name: "Orange Juice",
        description: "Squeezed to order",
        priceCents: 400,
        imageUrl: IMAGE("1600271886742-f049cd451bba"),
      },
    ],
  },
  {
    id: "seed-category-pastries",
    name: "Pastries",
    sortOrder: 3,
    items: [
      {
        id: "seed-item-croissant",
        name: "Croissant",
        description: "Butter croissant, baked each morning",
        priceCents: 300,
        imageUrl: IMAGE("1555507036-ab1f4038808a"),
      },
      {
        id: "seed-item-sourdough",
        name: "Sourdough Toast",
        description: "Two thick slices with butter and jam",
        priceCents: 340,
        imageUrl: IMAGE("1509440159596-0249088772ff"),
      },
      {
        id: "seed-item-french-toast",
        name: "French Toast",
        description: "Brioche, banana, blueberries and syrup",
        priceCents: 690,
        imageUrl: IMAGE("1484723091739-30a097e8f929"),
      },
      {
        id: "seed-item-chocolate-cake",
        name: "Chocolate Cake",
        description: "A thick slice, ganache and all",
        priceCents: 520,
        imageUrl: IMAGE("1578985545062-69928b1d9587"),
      },
    ],
  },
];

const PRODUCT_CATEGORIES = [
  { slug: "fresh-coffee", name: "Fresh Coffee", sortOrder: 1 },
  { slug: "bean-varieties", name: "Bean Varieties", sortOrder: 2 },
  { slug: "accessories", name: "Accessories", sortOrder: 3 },
  { slug: "coffee-cups", name: "Coffee Cups", sortOrder: 4 },
  { slug: "espresso-machines", name: "Espresso Machines", sortOrder: 5 },
  { slug: "italian-coffee", name: "Italian Coffee", sortOrder: 6 },
];

const PRODUCT_TAGS = [
  "Aroma",
  "Beans",
  "Black",
  "Casual",
  "Classic",
  "Cream",
  "Elegant",
  "Fresh",
];

type SeedProduct = {
  slug: string;
  name: string;
  description: string;
  categorySlug: string;
  priceCents: number;
  salePriceCents?: number;
  imageId: string;
  tags: string[];
  isNew?: boolean;
  soldOut?: boolean;
  rating?: number;
};

/** Every image below was downloaded and inspected before use. */
const PRODUCTS: SeedProduct[] = [
  {
    slug: "ethiopia-coffee",
    name: "Ethiopia Coffee",
    description: "Washed Yirgacheffe. Jasmine, bergamot and a long, clean finish.",
    categorySlug: "fresh-coffee",
    priceCents: 1500,
    imageId: "1524350876685-274059332603",
    tags: ["Beans", "Fresh", "Aroma"],
    rating: 5,
  },
  {
    slug: "french-press",
    name: "French Press",
    description: "Borosilicate glass and a stainless filter. Makes three cups.",
    categorySlug: "accessories",
    priceCents: 2300,
    imageId: "1445116572660-236099ec97a0",
    tags: ["Classic", "Elegant"],
    isNew: true,
    rating: 4,
  },
  {
    slug: "kenya-coffee",
    name: "Kenya Coffee",
    description: "Nyeri AA. Blackcurrant, tomato leaf and a firm acidity.",
    categorySlug: "fresh-coffee",
    priceCents: 1800,
    imageId: "1580933073521-dc49ac0d4e6a",
    tags: ["Beans", "Black"],
    rating: 4,
  },
  {
    slug: "dolce-gusto",
    name: "Dolce Gusto",
    description: "A box of sixteen capsules, medium roast.",
    categorySlug: "accessories",
    priceCents: 1200,
    imageId: "1595246140625-573b715d11dc",
    tags: ["Casual"],
    rating: 3,
  },
  {
    slug: "columbia-coffee",
    name: "Columbia Coffee",
    description: "Huila, fully washed. Caramel, red apple and cocoa.",
    categorySlug: "fresh-coffee",
    priceCents: 2100,
    imageId: "1517668808822-9ebb02f2a0e6",
    tags: ["Beans", "Cream"],
    rating: 4,
  },
  {
    slug: "coffee-kettle",
    name: "Coffee Kettle",
    description: "Gooseneck pour-over kettle with a counterweighted handle.",
    categorySlug: "accessories",
    priceCents: 10000,
    salePriceCents: 9000,
    imageId: "1442512595331-e89e73853f31",
    tags: ["Classic", "Elegant"],
    rating: 5,
  },
  {
    slug: "espresso-machine",
    name: "Espresso Machine",
    description: "Single-boiler machine with a matched burr grinder.",
    categorySlug: "espresso-machines",
    priceCents: 60000,
    imageId: "1611854779393-1b2da9d400fe",
    tags: ["Classic", "Elegant"],
    rating: 5,
  },
  {
    slug: "guatemala-coffee",
    name: "Guatemala Coffee",
    description: "Antigua, hard bean. Dark chocolate, orange peel, brown sugar.",
    categorySlug: "bean-varieties",
    priceCents: 2500,
    imageId: "1447933601403-0c6688de566e",
    tags: ["Beans", "Aroma"],
    rating: 5,
  },
  {
    slug: "filter-handle",
    name: "Filter Handle",
    description: "Bottomless 58mm portafilter, walnut handle.",
    categorySlug: "accessories",
    priceCents: 8000,
    imageId: "1511920170033-f8396924c348",
    tags: ["Classic"],
    soldOut: true,
    rating: 4,
  },
  {
    slug: "brazil-coffee",
    name: "Brazil Coffee",
    description: "Natural process. Peanut, milk chocolate, low acidity.",
    categorySlug: "bean-varieties",
    priceCents: 1700,
    imageId: "1587734195503-904fca47e0e9",
    tags: ["Beans", "Fresh"],
    rating: 4,
  },
  {
    slug: "ceramic-mug",
    name: "Ceramic Mug",
    description: "Stoneware, 300ml, glazed inside and out.",
    categorySlug: "coffee-cups",
    priceCents: 1400,
    imageId: "1544787219-7f47ccb76574",
    tags: ["Casual", "Cream"],
    rating: 4,
  },
  {
    slug: "travel-mug",
    name: "Travel Mug",
    description: "Enamelled steel, holds heat for four hours.",
    categorySlug: "coffee-cups",
    priceCents: 2200,
    imageId: "1572119865084-43c285814d63",
    tags: ["Casual"],
    rating: 3,
  },
  {
    slug: "espresso-glass",
    name: "Espresso Glass",
    description: "Double-walled glass, 80ml. Sold singly.",
    categorySlug: "coffee-cups",
    priceCents: 900,
    imageId: "1610889556528-9a770e32642f",
    tags: ["Elegant", "Black"],
    rating: 4,
  },
  {
    slug: "moka-pot",
    name: "Moka Pot",
    description: "Six-cup aluminium stovetop, the Italian standard.",
    categorySlug: "italian-coffee",
    priceCents: 4500,
    imageId: "1509785307050-d4066910ec1e",
    tags: ["Classic", "Aroma"],
    rating: 4,
  },
];

async function seedCatalogue() {
  for (const category of PRODUCT_CATEGORIES) {
    await prisma.productCategory.upsert({
      where: { slug: category.slug },
      update: { name: category.name, sortOrder: category.sortOrder },
      create: category,
    });
  }

  for (const name of PRODUCT_TAGS) {
    const slug = name.toLowerCase();
    await prisma.productTag.upsert({
      where: { slug },
      update: { name },
      create: { name, slug },
    });
  }

  for (const product of PRODUCTS) {
    const category = await prisma.productCategory.findUniqueOrThrow({
      where: { slug: product.categorySlug },
    });

    const fields = {
      categoryId: category.id,
      name: product.name,
      description: product.description,
      priceCents: product.priceCents,
      salePriceCents: product.salePriceCents ?? null,
      // The invariant from schema.prisma, applied at the only write path there
      // currently is. Never set this by hand.
      effectivePriceCents: product.salePriceCents ?? product.priceCents,
      // Larger than the menu thumbnails: these render as square product tiles.
      imageUrl: IMAGE(product.imageId, 800),
      status: product.soldOut ? ("SOLD_OUT" as const) : ("ACTIVE" as const),
      isNew: product.isNew ?? false,
      rating: product.rating ?? null,
    };

    const tags = { set: product.tags.map((tag) => ({ slug: tag.toLowerCase() })) };

    await prisma.product.upsert({
      where: { slug: product.slug },
      // `set` replaces the tag list outright, so re-running cannot accumulate
      // stale joins the way `connect` would.
      update: { ...fields, tags },
      create: { slug: product.slug, ...fields, tags: { connect: tags.set } },
    });
  }

  return PRODUCTS.length;
}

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

  for (const category of MENU) {
    // `update` carries the same fields as `create` so re-running the seed
    // refreshes existing rows. The original version passed `update: {}`, which
    // meant new fields (like imageUrl) never reached rows that already existed.
    await prisma.category.upsert({
      where: { id: category.id },
      update: { name: category.name, sortOrder: category.sortOrder },
      create: { id: category.id, name: category.name, sortOrder: category.sortOrder },
    });

    for (const item of category.items) {
      const fields = {
        categoryId: category.id,
        name: item.name,
        description: item.description,
        priceCents: item.priceCents,
        imageUrl: item.imageUrl,
      };

      await prisma.menuItem.upsert({
        where: { id: item.id },
        // deleteMany clears the previous options first; without it every seed
        // run would stack another copy of the same option onto the item.
        update: {
          ...fields,
          options: { deleteMany: {}, create: item.options ?? [] },
        },
        create: {
          id: item.id,
          ...fields,
          options: { create: item.options ?? [] },
        },
      });
    }
  }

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

  const productCount = await seedCatalogue();

  const itemCount = MENU.reduce((total, category) => total + category.items.length, 0);
  console.log(
    `Seed complete: ${MENU.length} menu categories, ${itemCount} menu items, ` +
      `${productCount} products. Demo login password for all seeded users: ${DEMO_PASSWORD}`,
  );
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
