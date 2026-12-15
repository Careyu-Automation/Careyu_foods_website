import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { shippedEmail, sendEmail } from "@/lib/email";
import { hasDatabase, prisma } from "@/lib/db";
import { can } from "@/lib/rbac";
import { formatINR } from "@/lib/utils";
import type { OrderStatus } from "@prisma/client";

export const dynamic = "force-dynamic";
export const metadata = { title: "Orders" };

const statuses: OrderStatus[] = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED", "REFUNDED"];

export default async function OrdersAdmin() {
  if (!hasDatabase()) return <p>Database is not connected.</p>;
  const orders = await prisma.order.findMany({ orderBy: { createdAt: "desc" }, take: 50, include: { items: true } });
  return (
    <div>
      <h1 className="text-4xl font-extrabold">Orders</h1>
      <ul className="mt-6 space-y-4">
        {orders.map((order) => (
          <li key={order.id} className="rounded-card bg-card p-4">
            <p className="font-extrabold"><span className="type-tech">{order.orderNumber}</span> · {formatINR(order.totalPaise)}</p>
            <p className="text-sm">{order.email} · {order.phone} · {order.status}</p>
            <p className="text-sm">{order.items.map((item) => `${item.qty}× ${item.name}`).join(", ")}</p>
            <form action={updateOrder} className="mt-3 flex flex-wrap gap-2">
              <input type="hidden" name="id" value={order.id} />
              <select className="field max-w-48" name="status" defaultValue={order.status} aria-label="Status">
                {statuses.map((status) => <option key={status}>{status}</option>)}
              </select>
              <input className="field max-w-48" name="tracking" placeholder="Tracking" />
              <input className="field max-w-64" name="note" placeholder="Internal note" />
              <button className="shrink-0 rounded-full bg-brand-ink px-4 py-2 font-bold text-brand-cream" type="submit">Update</button>
            </form>
            <a className="mt-2 inline-block text-xs underline" href={`/admin/orders/${order.id}/label`}>Shipping label</a>
          </li>
        ))}
        {orders.length === 0 && <li>No orders yet.</li>}
      </ul>
    </div>
  );
}

async function updateOrder(formData: FormData) {
  "use server";
  const session = await auth();
  if (!can(session?.user?.role, "orders.manage") || !hasDatabase()) return;
  const id = String(formData.get("id"));
  const status = String(formData.get("status")) as OrderStatus;
  const tracking = String(formData.get("tracking") || "");
  const note = String(formData.get("note") || "");
  const order = await prisma.order.update({
    where: { id },
    data: { status, notes: note || undefined },
  });
  if (tracking) {
    await prisma.shipment.create({ data: { orderId: id, tracking, status, carrier: "[CARRIER]", shippedAt: status === "SHIPPED" ? new Date() : null } });
    if (status === "SHIPPED") await sendEmail({ to: order.email, ...shippedEmail(order.orderNumber, tracking) });
  }
  await prisma.auditLog.create({ data: { actorId: session?.user?.id, action: "order.update", entity: "Order", entityId: id, meta: { status } } });
  revalidatePath("/admin/orders");
}
