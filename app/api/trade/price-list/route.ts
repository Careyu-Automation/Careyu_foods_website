import { auth } from "@/auth";
import { retailProducts } from "@/lib/catalog";
import { canAccessTrade } from "@/lib/rbac";
import { siteConfig } from "@/lib/siteConfig";

export async function GET() {
  const session = await auth();
  if (!canAccessTrade(session?.user?.role, Boolean(session?.user?.tradeApproved))) {
    return new Response("Sign in with a trade account.", { status: 401 });
  }
  const header = "sku,name,pack,ean,mrp_inr,trade_price";
  const rows = retailProducts().map((product) =>
    [
      product.variant.sku,
      product.name,
      product.variant.name,
      product.variant.ean,
      ((product.variant.mrpPaise ?? 0) / 100).toFixed(0),
      siteConfig.tradePriceLabel,
    ].join(","),
  );
  return new Response([header, ...rows].join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": "attachment; filename=careyu-price-list.csv",
    },
  });
}
