import { notFound } from "next/navigation";
import { hasDatabase, prisma } from "@/lib/db";

export default async function LabelPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!hasDatabase()) notFound();
  const order = await prisma.order.findUnique({ where: { id } });
  if (!order) notFound();
  const address = order.addressSnapshot as { name?: string; line1?: string; city?: string; pincode?: string; phone?: string };
  return (
    <article className="mx-auto max-w-md bg-white p-8 text-brand-ink">
      <p className="text-xs font-bold uppercase tracking-[0.2em]">CAREYU FOODS · [CARRIER]</p>
      <h1 className="type-tech mt-2 text-2xl">{order.orderNumber}</h1>
      <p className="mt-4">{address.name}<br />{address.line1}<br />{address.city} {address.pincode}<br />{address.phone}</p>
      <p className="mt-6 text-xs">Print this page. A live courier integration is not connected.</p>
    </article>
  );
}
