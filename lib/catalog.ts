import { siteConfig } from "@/lib/siteConfig";

export type CatalogueImage = { src: string; alt: string };

export type CatalogueVariant = {
  sku: string;
  ean: string | null;
  name: string;
  pricePaise: number | null;
  mrpPaise: number | null;
  weightGrams: number;
  packSize: number;
  pouchGrams: number;
  kcal: number | null;
  fatTimes10: number | null;
  sugarsTimes10: number | null;
  sodiumMg: number | null;
};

export type CatalogueProduct = {
  slug: string;
  name: string;
  brandSlug: "cornista" | "milky-mist" | "al-hafa";
  brandName: string;
  categorySlug: string;
  categoryName: string;
  description: string;
  story: string;
  flavour: string;
  taste: "sweet" | "spicy" | "tangy" | "savoury" | "plain";
  halal: boolean;
  bestseller: boolean;
  enquiryOnly: boolean;
  ingredients: string;
  allergens: string;
  manufacturer: string;
  importer: string;
  images: CatalogueImage[];
  variant: CatalogueVariant;
};

const pack = "Display box of 12 pouches";
const ingredients = "[INGREDIENTS — print from pack]";
const allergens = "[ALLERGENS — print from pack]";

export const catalogue: CatalogueProduct[] = [
  {
    slug: "cornista-white-chocolate",
    name: "White Chocolate",
    brandSlug: "cornista",
    brandName: "Cornista",
    categorySlug: "freeze-dried-corn",
    categoryName: "Freeze-dried sweet corn",
    description:
      "Freeze-dried sweet corn finished with white chocolate. A display box of 12 single-serve pouches, 17 g each.",
    story:
      "Made by Chiang Mai Frozen Foods PCL in Thailand and imported by CAREYU FOODS. Sold as a retail display box.",
    flavour: "White Chocolate",
    taste: "sweet",
    halal: true,
    bestseller: false,
    enquiryOnly: false,
    ingredients,
    allergens,
    manufacturer: siteConfig.maker,
    importer: siteConfig.importer,
    images: [
      { src: "/images/pouches/white-chocolate.svg", alt: "Cornista White Chocolate pouch illustration" },
      { src: "/images/pouches/white-chocolate-back.svg", alt: "Cornista White Chocolate nutrition side" },
    ],
    variant: {
      sku: "COR-WHC-12",
      ean: "8859637205010",
      name: pack,
      pricePaise: siteConfig.boxMrpPaise,
      mrpPaise: siteConfig.boxMrpPaise,
      weightGrams: 17 * 12,
      packSize: 12,
      pouchGrams: 17,
      kcal: 80,
      fatTimes10: 35,
      sugarsTimes10: 70,
      sodiumMg: 10,
    },
  },
  {
    slug: "cornista-caramel-butter",
    name: "Caramel Butter",
    brandSlug: "cornista",
    brandName: "Cornista",
    categorySlug: "freeze-dried-corn",
    categoryName: "Freeze-dried sweet corn",
    description:
      "Freeze-dried sweet corn with caramel butter. A display box of 12 single-serve pouches, 17 g each.",
    story:
      "Made by Chiang Mai Frozen Foods PCL in Thailand and imported by CAREYU FOODS. Same published nutrition as White Chocolate.",
    flavour: "Caramel Butter",
    taste: "sweet",
    halal: false,
    bestseller: false,
    enquiryOnly: false,
    ingredients,
    allergens,
    manufacturer: siteConfig.maker,
    importer: siteConfig.importer,
    images: [
      { src: "/images/pouches/caramel-butter.svg", alt: "Cornista Caramel Butter pouch illustration" },
      { src: "/images/pouches/caramel-butter-back.svg", alt: "Cornista Caramel Butter nutrition side" },
    ],
    variant: {
      sku: "COR-CAB-12",
      ean: "8859637205027",
      name: pack,
      pricePaise: siteConfig.boxMrpPaise,
      mrpPaise: siteConfig.boxMrpPaise,
      weightGrams: 17 * 12,
      packSize: 12,
      pouchGrams: 17,
      kcal: 80,
      fatTimes10: 35,
      sugarsTimes10: 70,
      sodiumMg: 10,
    },
  },
  {
    slug: "cornista-wasabi",
    name: "Wasabi",
    brandSlug: "cornista",
    brandName: "Cornista",
    categorySlug: "freeze-dried-corn",
    categoryName: "Freeze-dried sweet corn",
    description: "Freeze-dried sweet corn with wasabi. A display box of 12 single-serve pouches, 11 g each.",
    story: "Made by Chiang Mai Frozen Foods PCL in Thailand and imported by CAREYU FOODS.",
    flavour: "Wasabi",
    taste: "spicy",
    halal: false,
    bestseller: false,
    enquiryOnly: false,
    ingredients,
    allergens,
    manufacturer: siteConfig.maker,
    importer: siteConfig.importer,
    images: [
      { src: "/images/pouches/wasabi.svg", alt: "Cornista Wasabi pouch illustration" },
      { src: "/images/pouches/wasabi-back.svg", alt: "Cornista Wasabi nutrition side" },
    ],
    variant: {
      sku: "COR-WAS-12",
      ean: "8859637205041",
      name: pack,
      pricePaise: siteConfig.boxMrpPaise,
      mrpPaise: siteConfig.boxMrpPaise,
      weightGrams: 11 * 12,
      packSize: 12,
      pouchGrams: 11,
      kcal: 50,
      fatTimes10: 10,
      sugarsTimes10: 20,
      sodiumMg: 65,
    },
  },
  {
    slug: "cornista-sour-cream-onion",
    name: "Sour Cream & Onion",
    brandSlug: "cornista",
    brandName: "Cornista",
    categorySlug: "freeze-dried-corn",
    categoryName: "Freeze-dried sweet corn",
    description:
      "Freeze-dried sweet corn with sour cream and onion. A display box of 12 single-serve pouches, 11 g each.",
    story: "Made by Chiang Mai Frozen Foods PCL in Thailand and imported by CAREYU FOODS.",
    flavour: "Sour Cream & Onion",
    taste: "tangy",
    halal: false,
    bestseller: false,
    enquiryOnly: false,
    ingredients,
    allergens,
    manufacturer: siteConfig.maker,
    importer: siteConfig.importer,
    images: [
      { src: "/images/pouches/sour-cream-onion.svg", alt: "Cornista Sour Cream and Onion pouch illustration" },
      { src: "/images/pouches/sour-cream-onion-back.svg", alt: "Cornista Sour Cream and Onion nutrition side" },
    ],
    variant: {
      sku: "COR-SCO-12",
      ean: "8859637205058",
      name: pack,
      pricePaise: siteConfig.boxMrpPaise,
      mrpPaise: siteConfig.boxMrpPaise,
      weightGrams: 11 * 12,
      packSize: 12,
      pouchGrams: 11,
      kcal: 50,
      fatTimes10: 10,
      sugarsTimes10: 30,
      sodiumMg: 95,
    },
  },
];

export const dairyCategories = [
  { slug: "paneer", name: "Paneer & Khova", blurb: "Paneer, high protein paneer and khova. Ask for the price list." },
  { slug: "butter", name: "Butter", blurb: "Cooking butter and table butter. Ask for the price list." },
  { slug: "cheese", name: "Cheese", blurb: "Cheddar cheese, cream cheese and cheese slices. Ask for the price list." },
  { slug: "curd", name: "Curd & Yogurt", blurb: "Fresh curd, probiotic curd, Greek yogurt and skyr. Ask for the price list." },
  { slug: "frozen", name: "Frozen Products", blurb: "Frozen paneer, mozzarella and pizza cheese. Ask for the price list." },
  { slug: "milk", name: "Milk & Beverages", blurb: "Toned milk, milkshakes, lassi and fresh cream. Ask for the price list." },
  { slug: "ready", name: "Ready-to-Cook", blurb: "Pizza varieties, cheese balls and paneer fingers. Ask for the price list." },
] as const;

export const alHafaCategories = [
  { slug: "frozen-snacks", name: "Frozen snacks", blurb: "Al Hafa frozen snack range. Ask for the current price list." },
  { slug: "ready-to-fry", name: "Ready to fry", blurb: "Food-service packs. Ask for the current price list." },
  { slug: "horeca", name: "HoReCa packs", blurb: "Kitchen packs for hotels and restaurants. Ask for the current price list." },
] as const;

export const brands = [
  {
    slug: "cornista",
    name: "Cornista",
    accent: "#F9C21E",
    enquiryOnly: false,
    tagline: "Freeze-dried sweet corn from Thailand.",
    description:
      "Cornista is the first brand CAREYU FOODS imports. Four flavours, each a display box of 12 pouches. Made by Chiang Mai Frozen Foods PCL. MRP ₹1,260 a box, inclusive of taxes.",
  },
  {
    slug: "milky-mist",
    name: "Milky Mist",
    accent: "#DCEBF7",
    enquiryOnly: true,
    tagline: "Authorised distributor. Cold storage in Madurai.",
    description:
      "CAREYU FOODS is an authorised Milky Mist distributor. Dairy from our Madurai cold storage is catalogue and enquiry only — there is no online price.",
  },
  {
    slug: "al-hafa",
    name: "Al Hafa",
    accent: "#ECDFF5",
    enquiryOnly: true,
    tagline: "Super stockist for frozen snacks.",
    description:
      "CAREYU FOODS is a super stockist for Al Hafa frozen snacks. The range is supplied to trade from Madurai. Prices are shared on the trade list, not on the website.",
  },
] as const;

export function retailProducts() {
  return catalogue.filter((product) => !product.enquiryOnly && product.variant.pricePaise != null);
}

export function getCatalogueProduct(slug: string) {
  return catalogue.find((product) => product.slug === slug) ?? null;
}

export function getBySku(sku: string) {
  return catalogue.find((product) => product.variant.sku === sku) ?? null;
}
