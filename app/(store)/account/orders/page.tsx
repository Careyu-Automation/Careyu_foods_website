import Link from "next/link";
import { auth } from "@/auth";
import { hasDatabase, prisma } from "@/lib/db";
import { formatDate, formatINR } from "@/lib/utils";

export const metadata = { title: "Orders" };

export default async function OrdersPage() {
  const session = await auth();
  if (!hasDatabase() || !session?.user?.id) return <p>Orders appear here after the database is connected.</p>;
  const orders = await prisma.order.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    include: { shipments: true },
  });
  if (!orders.length) return <p>No orders yet.</p>;
  return (
    <div>
      <h1 className="text-4xl font-extrabold">Orders</h1>
      <ul className="mt-6 divide-y divide-line">
        {orders.map((order) => (
          <li key={order.id} className="py-4">
            <Link href={`/account/orders/${order.id}`} className="font-bold">{order.orderNumber}</Link>
            <p className="text-sm">{formatDate(order.createdAt)} · {order.status} · {formatINR(order.totalPaise)}</p>
            <ol className="mt-2 flex flex-wrap gap-2 text-xs">
              {["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED"].map((step) => (
                <li key={step} className={step === order.status ? "rounded-full bg-brand-yellow px-2 py-1 font-bold" : "rounded-full bg-muted px-2 py-1"}>{step}</li>
              ))}
            </ol>
          </li>
        ))}
      </ul>
    </div>
  );
}
