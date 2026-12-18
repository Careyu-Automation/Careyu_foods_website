import type { MetadataRoute } from "next";
import { brands, catalogue } from "@/lib/catalog";
import { siteConfig } from "@/lib/siteConfig";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "",
    "/shop",
    "/about",
    "/contact",
    "/become-a-stockist",
    "/brands",
    ...brands.map((brand) => `/brands/${brand.slug}`),
    "/faq",
    "/shipping",
    "/refunds",
    "/terms",
    "/privacy",
  ];
  return [
    ...paths.map((path) => ({ url: `${siteConfig.url}${path || "/"}`, changeFrequency: "weekly" as const, priority: path === "" ? 1 : 0.7 })),
    ...catalogue.map((product) => ({ url: `${siteConfig.url}/product/${product.slug}`, changeFrequency: "weekly" as const, priority: 0.8 })),
  ];
}
