import { hasDatabase, prisma } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata = { title: "Discounts" };

export default async function DiscountsPage() {
  if (!hasDatabase()) return <p>Database is not connected.</p>;
  const discounts = await prisma.discount.findMany({ where: { deletedAt: null }, include: { _count: { select: { usages: true } } } });
  return (
    <div>
      <h1 className="text-4xl font-extrabold">Discounts</h1>
      <ul className="mt-6 space-y-3">
        {discounts.map((discount) => (
          <li key={discount.id} className="rounded-3xl bg-card p-4 text-sm">
            <p className="font-bold">{discount.code} · {discount.type} · {discount.value}</p>
            <p>Min boxes {discount.minBoxes ?? "—"} · Used {discount._count.usages}{discount.usageLimit ? ` / ${discount.usageLimit}` : ""} · {discount.active ? "Active" : "Off"} · auto {discount.autoApply ? "yes" : "no"}</p>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm text-foreground/70">BUY2GET5 is seeded as 5% from 2 boxes. Add further codes in Prisma Studio until the create form is extended.</p>
    </div>
  );
}
