import { auth } from "@/auth";
import { CheckoutForm } from "@/components/checkout/checkout-form";
import { getSettings } from "@/lib/services/settings";

export const metadata = { title: "Checkout" };

export default async function CheckoutPage() {
  const [session, settings] = await Promise.all([auth(), getSettings()]);
  return <CheckoutForm email={session?.user?.email} shippingFlatPaise={settings.shippingFlatPaise} />;
}
