import { filterProducts, getCatalogue } from "@/lib/services/catalogue";
import type { ProductQuery } from "@/lib/types";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const query: ProductQuery = {
    taste: url.searchParams.get("taste") || undefined,
    size: url.searchParams.get("size") || undefined,
    sort: (url.searchParams.get("sort") as ProductQuery["sort"]) || "featured",
    offset: Number(url.searchParams.get("offset") || 0),
    limit: Number(url.searchParams.get("limit") || 12),
    q: url.searchParams.get("q") || undefined,
    brand: url.searchParams.get("brand") || undefined,
    purchasableOnly: url.searchParams.get("purchasable") === "1",
    maxPrice: url.searchParams.get("maxPrice") ? Number(url.searchParams.get("maxPrice")) : undefined,
  };
  const products = await getCatalogue();
  return Response.json(filterProducts(products, query));
}
