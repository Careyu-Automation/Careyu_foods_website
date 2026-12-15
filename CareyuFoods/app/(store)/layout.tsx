import { AnnouncementBar, Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { CartDrawer } from "@/components/layout/cart-drawer";
import { getCatalogue } from "@/lib/services/catalogue";
import { getSettings } from "@/lib/services/settings";

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const [products, settings] = await Promise.all([getCatalogue(), getSettings()]);
  return (
    <>
      <AnnouncementBar messages={settings.announcements} />
      <Header products={products} />
      <main id="main">{children}</main>
      <Footer />
      <CartDrawer shippingFlatPaise={settings.shippingFlatPaise} />
    </>
  );
}
