import { AnnouncementBar } from "@/components/layout/header";
import { SiteNav } from "@/components/layout/site-nav";
import { Footer } from "@/components/layout/footer";
import { CartDrawer } from "@/components/layout/cart-drawer";
import { leadPhoto } from "@/components/shop/pouch-photos";
import { CartStockSync } from "@/components/store/cart-stock-sync";
import type { FavouritePick } from "@/lib/cart-favourites";
import { getCatalogue } from "@/lib/services/catalogue";
import { getSettings } from "@/lib/services/settings";

export const dynamic = "force-dynamic";

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const [settings, catalogue] = await Promise.all([getSettings(), getCatalogue()]);
  const picks: FavouritePick[] = catalogue.map((product) => ({
    sku: product.variant.sku,
    slug: product.slug,
    name: product.name,
    brandName: product.brandName,
    brandSlug: product.brandSlug,
    flavour: product.flavour,
    image: leadPhoto(product)?.src ?? product.images[0]?.src ?? "",
    pricePaise: product.variant.pricePaise,
    packSize: product.variant.packSize,
    pouchGrams: product.variant.pouchGrams,
    availableQty: product.availableQty,
    enquiryOnly: product.enquiryOnly,
  }));
  return (
    <>
      <SiteNav />
      <div className="pt-24">
        <AnnouncementBar messages={settings.announcements} />
        <main id="main">{children}</main>
        <Footer />
      </div>
      <CartDrawer shippingFlatPaise={settings.shippingFlatPaise} picks={picks} />
      <CartStockSync />
    </>
  );
}
