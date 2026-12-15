import "server-only";
import { unstable_cache } from "next/cache";
import { catalogue } from "@/lib/catalog";
import { hasDatabase, prisma } from "@/lib/db";
import { log } from "@/lib/logger";
import type { ProductQuery, StoreProduct, StoreReview } from "@/lib/types";

function fromCatalogue(): StoreProduct[] {
  return catalogue.map((product) => ({
    ...product,
    id: product.variant.sku,
    variant: { ...product.variant, id: product.variant.sku },
  }));
}

type ProductRow = Awaited<ReturnType<typeof loadRows>>[number];

async function loadRows() {
  return prisma.product.findMany({
    where: { deletedAt: null, published: true },
    include: {
      brand: true,
      media: { orderBy: { sort: "asc" } },
      variants: { where: { deletedAt: null, active: true }, orderBy: { sku: "asc" } },
    },
    orderBy: { name: "asc" },
  });
}

function mapRow(row: ProductRow): StoreProduct | null {
  const variant = row.variants[0];
  if (!variant) return null;
  const images =
    row.media.length > 0
      ? row.media.map((media) => ({ src: media.url, alt: media.alt }))
      : [{ src: "/images/pouches/white-chocolate.svg", alt: row.name }];
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    brandSlug: row.brand.slug,
    brandName: row.brand.name,
    description: row.description,
    story: row.story ?? "",
    flavour: row.flavour ?? row.name,
    taste: row.taste ?? "plain",
    halal: row.halal,
    bestseller: row.bestseller,
    enquiryOnly: row.enquiryOnly,
    ingredients: row.ingredients ?? "[INGREDIENTS — print from pack]",
    allergens: row.allergens ?? "[ALLERGENS — print from pack]",
    manufacturer: row.manufacturer ?? "",
    importer: row.importer ?? "CAREYU FOODS",
    images,
    variant: {
      id: variant.id,
      sku: variant.sku,
      ean: variant.ean,
      name: variant.name,
      pricePaise: variant.pricePaise,
      mrpPaise: variant.mrpPaise,
      weightGrams: variant.weightGrams,
      packSize: variant.packSize,
      pouchGrams: variant.pouchGrams,
      kcal: variant.kcal,
      fatTimes10: variant.fatTimes10,
      sugarsTimes10: variant.sugarsTimes10,
      sodiumMg: variant.sodiumMg,
    },
  };
}

async function readDatabaseCatalogue() {
  const rows = await loadRows();
  return rows.map(mapRow).filter((row): row is StoreProduct => row != null);
}

const cachedCatalogue = unstable_cache(readDatabaseCatalogue, ["catalogue"], {
  tags: ["products"],
  revalidate: 300,
});

export async function getCatalogue(): Promise<StoreProduct[]> {
  if (!hasDatabase()) return fromCatalogue();
  try {
    const rows = await cachedCatalogue();
    if (rows.length === 0) return fromCatalogue();
    return rows;
  } catch (error) {
    log("warn", "catalogue.fallback", { message: error instanceof Error ? error.message : "error" });
    return fromCatalogue();
  }
}

export function filterProducts(products: StoreProduct[], query: ProductQuery) {
  let list = products.slice();
  if (query.purchasableOnly) {
    list = list.filter((product) => !product.enquiryOnly && product.variant.pricePaise != null);
  }
  if (query.brand) list = list.filter((product) => product.brandSlug === query.brand);
  if (query.taste) list = list.filter((product) => product.taste === query.taste);
  if (query.size) {
    const grams = Number(query.size);
    list = list.filter((product) => product.variant.pouchGrams === grams);
  }
  if (query.maxPrice != null) {
    list = list.filter((product) => (product.variant.pricePaise ?? Infinity) <= query.maxPrice!);
  }
  if (query.minPrice != null) {
    list = list.filter((product) => (product.variant.pricePaise ?? 0) >= query.minPrice!);
  }
  if (query.q) {
    const q = query.q.toLowerCase();
    list = list.filter((product) =>
      [product.name, product.flavour, product.brandName, product.description, product.variant.sku]
        .join(" ")
        .toLowerCase()
        .includes(q),
    );
  }
  const sort = query.sort ?? "featured";
  if (sort === "price-asc") {
    list.sort((a, b) => (a.variant.pricePaise ?? 0) - (b.variant.pricePaise ?? 0));
  } else if (sort === "price-desc") {
    list.sort((a, b) => (b.variant.pricePaise ?? 0) - (a.variant.pricePaise ?? 0));
  } else if (sort === "name") {
    list.sort((a, b) => a.name.localeCompare(b.name));
  } else {
    list.sort((a, b) => Number(b.bestseller) - Number(a.bestseller) || a.name.localeCompare(b.name));
  }
  const offset = query.offset ?? 0;
  const limit = query.limit ?? 12;
  const slice = list.slice(offset, offset + limit);
  const nextOffset = offset + limit < list.length ? offset + limit : null;
  return { items: slice, total: list.length, nextOffset };
}

export async function getProduct(slug: string) {
  const all = await getCatalogue();
  return all.find((product) => product.slug === slug) ?? null;
}

export async function getReviews(slug: string): Promise<StoreReview[]> {
  if (!hasDatabase()) return [];
  try {
    const product = await prisma.product.findFirst({
      where: { slug, deletedAt: null },
      select: { id: true },
    });
    if (!product) return [];
    const rows = await prisma.review.findMany({
      where: { productId: product.id, status: "APPROVED" },
      include: { media: true },
      orderBy: { createdAt: "desc" },
      take: 20,
    });
    return rows.map((review) => ({
      id: review.id,
      author: review.author,
      rating: review.rating,
      title: review.title,
      body: review.body,
      helpful: review.helpful,
      createdAt: review.createdAt.toISOString(),
      photos: review.media.map((media) => media.url),
    }));
  } catch (error) {
    log("warn", "reviews.read_failed", { message: error instanceof Error ? error.message : "error" });
    return [];
  }
}
