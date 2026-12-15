import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { hasDatabase, prisma } from "@/lib/db";
import { formatINR } from "@/lib/utils";

export default async function OrderDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  if (!hasDatabase() || !session?.user?.id) notFound();
  const order = await prisma.order.findFirst({
    where: { id, userId: session.user.id },
    include: { items: true, shipments: true },
  });
  if (!order) notFound();
  return (
    <div>
      <h1 className="text-4xl font-extrabold">{order.orderNumber}</h1>
      <p className="mt-2 text-sm">{order.status}</p>
      <ul className="mt-4">
        {order.items.map((item) => (
          <li key={item.id} className="flex justify-between py-1 text-sm">
            <span>{item.qty} × {item.name}</span>
            <span>{formatINR(item.lineTotalPaise)}</span>
          </li>
        ))}
      </ul>
      <p className="mt-4 font-bold">Total {formatINR(order.totalPaise)}</p>
      {order.shipments[0]?.tracking && <p className="mt-2 text-sm">Tracking {order.shipments[0].tracking}</p>}
      <a className="mt-4 inline-block underline" href={`/account/orders/${order.id}/invoice`}>Invoice</a>
    </div>
  );
}
