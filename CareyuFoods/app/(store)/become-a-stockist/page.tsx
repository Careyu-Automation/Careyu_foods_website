import { StockistForm } from "@/components/trade/stockist-form";
import { siteConfig } from "@/lib/siteConfig";

export const metadata = { title: "Become a stockist" };

export default function Page() {
  return (
    <div className="mx-auto grid max-w-5xl gap-10 px-4 py-12 lg:grid-cols-2">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-red">Trade</p>
        <h1 className="mt-2 text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">Become a stockist</h1>
        <p className="mt-4 leading-7 text-foreground/75">
          Supermarkets, kirana stores, cafés, bakeries, and HoReCa kitchens can ask for Cornista, Milky Mist, and Al Hafa.
          Minimum order quantity is {siteConfig.moq}. Trade prices are {siteConfig.tradePriceLabel} until a list is issued.
        </p>
      </div>
      <StockistForm />
    </div>
  );
}
