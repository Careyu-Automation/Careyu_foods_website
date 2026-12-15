import { CartPage } from "@/components/cart/cart-page";
import { getSettings } from "@/lib/services/settings";

export const metadata = { title: "Cart" };

export default async function Page() {
  const settings = await getSettings();
  return <CartPage shippingFlatPaise={settings.shippingFlatPaise} />;
}
