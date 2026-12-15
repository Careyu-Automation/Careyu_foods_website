import { ShopView } from "@/components/shop/shop-view";
import { filterProducts, getCatalogue } from "@/lib/services/catalogue";

export const metadata = { title: "Shop Cornista" };

export default async function ShopPage() {
  const products = await getCatalogue();
  const initial = filterProducts(products, { purchasableOnly: true, limit: 8, offset: 0 });
  return <ShopView initial={initial} />;
}
