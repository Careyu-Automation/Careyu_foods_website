import { hasDatabase, prisma } from "@/lib/db";
import { formatINR } from "@/lib/utils";
import { getSettings } from "@/lib/services/settings";

export const metadata = { title: "Admin" };
export const dynamic = "force-dynamic";

export default async function AdminHome() {
  if (!hasDatabase()) {
    return <p>Connect Postgres and run the seed to open live numbers. The shop still renders from the built-in catalogue.</p>;
  }
  const settings = await getSettings();
  const [orders, leads] = await Promise.all([
    prisma.order.findMany({ where: { status: { in: ["CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED"] } }, include: { items: true } }),
    prisma.lead.groupBy({ by: ["status"], _count: true }),
  ]);
  const revenue = orders.reduce((sum, order) => sum + order.totalPaise, 0);
  const aov = orders.length ? Math.round(revenue / orders.length) : 0;
  const counts = new Map<string, number>();
  for (const order of orders) {
    for (const item of order.items) counts.set(item.name, (counts.get(item.name) ?? 0) + item.qty);
  }
  const top = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4);
  const low = await prisma.inventoryLevel.findMany({ include: { variant: { include: { product: true } }, location: true } });
  const lowRows = low.filter((row) => row.qty - row.reserved <= settings.lowStockThreshold);

  return (
    <div>
      <h1 className="text-4xl font-extrabold">Dashboard</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <Card label="Revenue" value={formatINR(revenue)} />
        <Card label="Orders" value={String(orders.length)} />
        <Card label="Average order" value={formatINR(aov)} />
      </div>
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="rounded-card bg-card p-5">
          <h2 className="font-extrabold">Top products</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {top.map(([name, qty]) => (
              <li key={name} className="flex justify-between"><span>{name}</span><span>{qty}</span></li>
            ))}
            {top.length === 0 && <li>No paid orders yet.</li>}
          </ul>
        </section>
        <section className="rounded-card bg-card p-5">
          <h2 className="font-extrabold">Lead funnel</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {leads.map((row) => (
              <li key={row.status} className="flex justify-between"><span>{row.status}</span><span>{row._count}</span></li>
            ))}
          </ul>
        </section>
      </div>
      <section className="mt-6 rounded-card bg-card p-5">
        <h2 className="font-extrabold">Low stock</h2>
        <ul className="mt-3 text-sm">
          {lowRows.map((row) => (
            <li key={row.id}>{row.variant.product.name} · {row.location.city} · {row.qty - row.reserved} available</li>
          ))}
          {lowRows.length === 0 && <li>No location is under the alert line ({settings.lowStockThreshold}).</li>}
        </ul>
      </section>
    </div>
  );
}

function Card({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-card bg-card p-5 shadow-card">
      <p className="text-xs font-bold uppercase tracking-wide text-foreground/50">{label}</p>
      <p className="mt-2 text-3xl font-extrabold">{value}</p>
    </div>
  );
}
