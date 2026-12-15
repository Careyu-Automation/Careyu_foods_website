import Link from "next/link";

export const metadata = { title: "Price lists" };

export default function PriceListsPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-16">
      <h1 className="text-5xl font-extrabold">Price lists</h1>
      <p className="mt-4">The Cornista file includes MRP and leaves trade prices as [TRADE PRICE].</p>
      <p className="mt-4"><a className="underline" href="/api/trade/price-list">Download CSV</a></p>
      <p className="mt-6"><Link href="/trade">Back to the trade desk</Link></p>
    </div>
  );
}
