import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { hasDatabase, prisma } from "@/lib/db";
import { formatINR } from "@/lib/utils";
import { siteConfig } from "@/lib/siteConfig";

export default async function InvoicePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  if (!hasDatabase() || !session?.user?.id) notFound();
  const order = await prisma.order.findFirst({
    where: { id, userId: session.user.id },
    include: { items: true },
  });
  if (!order) notFound();
  const address = order.addressSnapshot as { line1?: string; city?: string; pincode?: string; name?: string };
  return (
    <article className="overflow-x-auto bg-white p-4 text-brand-ink sm:p-8 print:p-0">
      <h1 className="text-3xl font-extrabold">Tax invoice</h1>
      <p className="text-sm">CAREYU FOODS · GSTIN {siteConfig.gstin} · GST rate {siteConfig.gstRateLabel}</p>
      <p className="mt-4 font-bold">{order.orderNumber}</p>
      <p className="text-sm">{address.name}<br />{address.line1}<br />{address.city} {address.pincode}</p>
      {order.gstin && <p className="text-sm">Buyer GSTIN {order.gstin}</p>}
      <table className="mt-6 w-full text-sm">
        <tbody>
          {order.items.map((item) => (
            <tr key={item.id}><td>{item.name}</td><td>{item.qty}</td><td className="text-right">{formatINR(item.lineTotalPaise)}</td></tr>
          ))}
        </tbody>
      </table>
      <p className="mt-4 text-right text-xl font-extrabold">{formatINR(order.totalPaise)}</p>
      <p className="mt-6 text-xs">MRP is inclusive of taxes. Use the browser print dialog to save a PDF. The GST split stays unpublished until {siteConfig.gstRateLabel} is replaced.</p>
    </article>
  );
}
