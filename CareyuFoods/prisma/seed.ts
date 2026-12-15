import bcrypt from "bcryptjs";
import { PrismaClient, RoleName } from "@prisma/client";
import { brands, catalogue } from "../lib/catalog";
import { siteConfig } from "../lib/siteConfig";

const prisma = new PrismaClient();

const roles: { name: RoleName; description: string }[] = [
  { name: "CUSTOMER", description: "Retail shopper" },
  { name: "STOCKIST", description: "Approved trade buyer" },
  { name: "SALES", description: "Leads, customers, and order visibility" },
  { name: "STAFF", description: "Catalogue, stock, orders, and content" },
  { name: "OWNER", description: "Full access, including settings and audit" },
];

async function main() {
  const roleIds = new Map<RoleName, string>();
  for (const role of roles) {
    const row = await prisma.role.upsert({
      where: { name: role.name },
      update: { description: role.description },
      create: role,
    });
    roleIds.set(role.name, row.id);
  }

  for (const location of [
    { code: "CHENNAI", name: "Chennai", city: "Chennai" },
    { code: "MADURAI", name: "Madurai cold storage", city: "Madurai" },
  ]) {
    await prisma.location.upsert({ where: { code: location.code }, update: location, create: location });
  }

  for (const brand of brands) {
    await prisma.brand.upsert({
      where: { slug: brand.slug },
      update: {
        name: brand.name,
        tagline: brand.tagline,
        description: brand.description,
        accent: brand.accent,
        enquiryOnly: brand.enquiryOnly,
      },
      create: {
        slug: brand.slug,
        name: brand.name,
        tagline: brand.tagline,
        description: brand.description,
        accent: brand.accent,
        enquiryOnly: brand.enquiryOnly,
      },
    });
  }

  const category = await prisma.category.upsert({
    where: { slug: "freeze-dried-corn" },
    update: { name: "Freeze-dried sweet corn" },
    create: {
      slug: "freeze-dried-corn",
      name: "Freeze-dried sweet corn",
      brandId: (await prisma.brand.findUniqueOrThrow({ where: { slug: "cornista" } })).id,
    },
  });

  const stock = Number(process.env.SEED_STOCK_QTY || 120);
  const locations = await prisma.location.findMany();

  for (const product of catalogue) {
    const brand = await prisma.brand.findUniqueOrThrow({ where: { slug: product.brandSlug } });
    const saved = await prisma.product.upsert({
      where: { slug: product.slug },
      update: {
        name: product.name,
        description: product.description,
        story: product.story,
        flavour: product.flavour,
        taste: product.taste,
        halal: product.halal,
        enquiryOnly: product.enquiryOnly,
        ingredients: product.ingredients,
        allergens: product.allergens,
        manufacturer: product.manufacturer,
        importer: product.importer,
      },
      create: {
        slug: product.slug,
        name: product.name,
        brandId: brand.id,
        categoryId: category.id,
        description: product.description,
        story: product.story,
        flavour: product.flavour,
        taste: product.taste,
        halal: product.halal,
        bestseller: false,
        enquiryOnly: product.enquiryOnly,
        ingredients: product.ingredients,
        allergens: product.allergens,
        manufacturer: product.manufacturer,
        importer: product.importer,
        published: true,
      },
    });

    const variant = await prisma.variant.upsert({
      where: { sku: product.variant.sku },
      update: {
        ean: product.variant.ean,
        pricePaise: product.variant.pricePaise,
        mrpPaise: product.variant.mrpPaise,
        kcal: product.variant.kcal,
        fatTimes10: product.variant.fatTimes10,
        sugarsTimes10: product.variant.sugarsTimes10,
        sodiumMg: product.variant.sodiumMg,
      },
      create: {
        productId: saved.id,
        sku: product.variant.sku,
        ean: product.variant.ean,
        name: product.variant.name,
        pricePaise: product.variant.pricePaise,
        mrpPaise: product.variant.mrpPaise,
        weightGrams: product.variant.weightGrams,
        packSize: product.variant.packSize,
        pouchGrams: product.variant.pouchGrams,
        kcal: product.variant.kcal,
        fatTimes10: product.variant.fatTimes10,
        sugarsTimes10: product.variant.sugarsTimes10,
        sodiumMg: product.variant.sodiumMg,
      },
    });

    await prisma.media.deleteMany({ where: { productId: saved.id } });
    await prisma.media.createMany({
      data: product.images.map((image, sort) => ({
        productId: saved.id,
        url: image.src,
        alt: image.alt,
        sort,
      })),
    });

    for (const location of locations) {
      await prisma.inventoryLevel.upsert({
        where: { variantId_locationId: { variantId: variant.id, locationId: location.id } },
        update: {},
        create: { variantId: variant.id, locationId: location.id, qty: stock, reserved: 0 },
      });
    }
  }

  await prisma.discount.upsert({
    where: { code: "BUY2GET5" },
    update: { active: true, autoApply: true, value: 5, minBoxes: 2 },
    create: {
      code: "BUY2GET5",
      type: "PERCENTAGE",
      value: 5,
      minBoxes: 2,
      autoApply: true,
      active: true,
    },
  });

  await prisma.shippingZone.upsert({
    where: { id: "zone-default" },
    update: {},
    create: {
      id: "zone-default",
      name: siteConfig.deliveryArea,
      pincodePrefixes: "",
      chargePaise: null,
      active: true,
    },
  });

  await prisma.contentBlock.upsert({
    where: { key: "settings" },
    update: {},
    create: {
      key: "settings",
      title: "Settings",
      body: {
        announcements: [
          "Free delivery above ₹5,000",
          "Buy 2 boxes — BUY2GET5 takes 5% off",
          "Cornista freeze-dried sweet corn, imported from Thailand",
        ],
        freeDeliveryAbovePaise: 500000,
        lowStockThreshold: 10,
        gstRateLabel: "[GST RATE]",
      },
    },
  });

  const cornista = await prisma.brand.findUniqueOrThrow({ where: { slug: "cornista" } });
  await prisma.priceList.upsert({
    where: { id: "plist-cornista" },
    update: {},
    create: {
      id: "plist-cornista",
      brandId: cornista.id,
      title: "Cornista trade list",
      fileUrl: "/api/trade/price-list",
      gated: true,
      active: true,
    },
  });

  await upsertUser("OWNER", process.env.SEED_OWNER_EMAIL, process.env.SEED_OWNER_PASSWORD, process.env.SEED_OWNER_NAME, roleIds, true);
  await upsertUser("STOCKIST", process.env.SEED_STOCKIST_EMAIL, process.env.SEED_STOCKIST_PASSWORD, process.env.SEED_STOCKIST_NAME, roleIds, true);
}

async function upsertUser(
  role: RoleName,
  email: string | undefined,
  password: string | undefined,
  name: string | undefined,
  roleIds: Map<RoleName, string>,
  trade: boolean,
) {
  if (!email || !password) return;
  const passwordHash = await bcrypt.hash(password, 12);
  await prisma.user.upsert({
    where: { email },
    update: { passwordHash, roleId: roleIds.get(role)!, tradeApproved: trade, name },
    create: { email, passwordHash, roleId: roleIds.get(role)!, tradeApproved: trade, name: name ?? email },
  });
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
