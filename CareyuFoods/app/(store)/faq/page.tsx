import { AccordionList } from "@/components/ui/accordion";
import { siteConfig } from "@/lib/siteConfig";

export const metadata = { title: "FAQ" };

export default function FaqPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="mb-6 text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">FAQ</h1>
      <AccordionList
        items={[
          { id: "box", title: "What is in a Cornista box?", body: "Twelve pouches. White Chocolate and Caramel Butter are 17 g. Wasabi and Sour Cream & Onion are 11 g. MRP ₹1,260 a box, inclusive of taxes." },
          { id: "made", title: "Who makes it?", body: `Made by ${siteConfig.maker}. Imported by CAREYU FOODS.` },
          { id: "shops", title: "Can a shop buy this?", body: `Yes. Use Become a stockist. Minimum order is ${siteConfig.moq}. Trade prices are ${siteConfig.tradePriceLabel}.` },
          { id: "ship", title: "What does delivery cost?", body: `Free above ₹5,000. Otherwise ${siteConfig.shippingChargeLabel}, inside ${siteConfig.deliveryArea}.` },
          { id: "returns", title: "Can I return a box?", body: "The refund wording is not published yet. See the Refunds page and write to us." },
        ]}
      />
    </div>
  );
}
