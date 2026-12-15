import { siteConfig } from "@/lib/siteConfig";
import { StockistForm } from "@/components/trade/stockist-form";

export const metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <div className="mx-auto grid max-w-5xl gap-8 px-4 py-12 lg:grid-cols-2">
      <div>
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">Contact</h1>
        <p className="mt-4 leading-7">{siteConfig.address.street}, {siteConfig.address.city}. {siteConfig.phone}. {siteConfig.email}. Hours {siteConfig.hours}.</p>
        <p className="mt-4 text-sm">Cold storage: Madurai, capacity {siteConfig.coldStorage.capacity}.</p>
      </div>
      <StockistForm interestDefault="General enquiry" type="GENERAL" />
    </div>
  );
}
