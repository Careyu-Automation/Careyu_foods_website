/**
 * Unknown business facts stay as bracket placeholders.
 * Do not replace them with guessed certificates, prices, or policies.
 * Confirmed facts (Cornista MRP, free-delivery threshold, BUY2GET5) are real.
 */
export const siteConfig = {
  name: "CAREYU FOODS",
  legalName: "CAREYU FOODS",
  city: "Chennai",
  region: "Tamil Nadu",
  country: "India",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://careyufoods.com",
  description:
    "CAREYU FOODS imports Cornista freeze-dried sweet corn from Thailand, runs retail, and distributes Milky Mist and Al Hafa from cold storage in Madurai.",
  fssai: "[FSSAI NO.]",
  gstin: "[GSTIN]",
  phone: "089259 40387",
  email: "care@careyufoods.com",
  whatsapp: "089259 40387",
  instagram: process.env.NEXT_PUBLIC_SOCIAL_INSTAGRAM || "https://www.instagram.com/careyufoods/",
  linkedin: process.env.NEXT_PUBLIC_SOCIAL_LINKEDIN || "https://www.linkedin.com/company/careyu-foods/",
  youtube: process.env.NEXT_PUBLIC_SOCIAL_YOUTUBE || "https://www.youtube.com/@CAREYUFOODS",
  x: process.env.NEXT_PUBLIC_SOCIAL_X || "https://x.com/careyufoods",
  address: {
    street: "Kalyani Industrial Estate, No 1A, Vanagaram High Rd, Athipet, Gandhi Nagar, Village Ambattur",
    city: "Chennai",
    state: "Tamil Nadu",
    pincode: "600058",
    country: "India",
  },
  coldStorage: {
    city: "Madurai",
    capacity: "[CAPACITY]",
  },
  hours: "[DAYS]",
  moq: "[MOQ]",
  deliveryArea: "[DELIVERY AREA]",
  dispatchDays: "[DAYS]",
  shippingChargeLabel: "[SHIPPING CHARGE]",
  gstRateLabel: "[GST RATE]",
  tradePriceLabel: "[TRADE PRICE]",
  /** Paise. Null until SHIPPING_FLAT_PAISE or admin settings confirm a rate. */
  shippingFlatPaise: null as number | null,
  /** ₹5,000 — confirmed offer. Merchandise subtotal before the coupon. */
  freeDeliveryAbovePaise: 500_000,
  /** Admin alert only. Change in settings when operations wants a different line. */
  lowStockThreshold: 10,
  currency: "INR",
  locale: "en" as const,
  offers: {
    freeDelivery: "Free delivery above ₹5,000",
    announcements: [
      "Free delivery above ₹5,000",
      "Buy 2 boxes — BUY2GET5 takes 5% off",
      "Cornista freeze-dried sweet corn, imported from Thailand",
    ],
    coupon: {
      code: "BUY2GET5",
      minBoxes: 2,
      percent: 5,
      autoApply: true,
      label: "Buy 2 boxes, save 5%",
    },
  },
  maker: "Chiang Mai Frozen Foods PCL, Thailand",
  importer: "CAREYU FOODS",
  boxMrpPaise: 126_000,
  pouchMrpPaise: 10_500,
  packSize: 12,
  locations: [
    { code: "CHENNAI", name: "Chennai", city: "Chennai" },
    { code: "MADURAI", name: "Madurai cold storage", city: "Madurai" },
  ],
} as const;

export function isPlaceholder(value: string | null | undefined) {
  if (!value) return true;
  return value.trim().startsWith("[");
}

export function contactHref(kind: "tel" | "mailto" | "https", value: string) {
  if (isPlaceholder(value)) return null;
  if (kind === "tel") return `tel:${value.replace(/\s/g, "")}`;
  if (kind === "mailto") return `mailto:${value}`;
  return value;
}

export function shippingFlatFromEnv() {
  const raw = process.env.SHIPPING_FLAT_PAISE;
  if (!raw) return siteConfig.shippingFlatPaise;
  const n = Number(raw);
  if (!Number.isInteger(n) || n < 0) return null;
  return n;
}
