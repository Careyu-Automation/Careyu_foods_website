import Link from "next/link";
import { auth } from "@/auth";
import { siteConfig } from "@/lib/siteConfig";
import { retailProducts } from "@/lib/catalog";
import { BulkForm } from "@/components/trade/bulk-form";

export const metadata = { title: "Trade desk" };

export default async function TradeHome() {
  const session = await auth();
  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <p className="text-xs font-bold uppercase tracking-[0.2em]">Signed in as {session?.user?.role}</p>
      <h1 className="mt-2 text-4xl font-extrabold sm:text-5xl">Trade desk</h1>
      <p className="mt-3 text-foreground/75">Minimum order {siteConfig.moq}. Trade prices stay {siteConfig.tradePriceLabel} until a list is issued. Retail MRP is shown so you can compare.</p>
      <div className="mt-6 overflow-x-auto rounded-card border border-line">
        <table className="w-full min-w-[28rem] text-sm">
          <thead className="bg-muted text-left"><tr><th className="p-3">SKU</th><th>Flavour</th><th>MRP</th><th>Trade</th></tr></thead>
          <tbody>
            {retailProducts().map((product) => (
              <tr key={product.variant.sku} className="border-t border-line">
                <td className="p-3">{product.variant.sku}</td>
                <td>{product.name}</td>
                <td>₹1,260</td>
                <td>{siteConfig.tradePriceLabel}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-4"><Link className="underline" href="/api/trade/price-list">Download price list CSV</Link></p>
      <h2 className="mt-10 text-2xl font-extrabold">Bulk order</h2>
      <BulkForm />
    </div>
  );
}
