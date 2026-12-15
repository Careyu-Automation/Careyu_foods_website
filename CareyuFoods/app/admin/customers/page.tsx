import { hasDatabase, prisma } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata = { title: "Customers" };

export default async function CustomersPage() {
  if (!hasDatabase()) return <p>Database is not connected.</p>;
  const users = await prisma.user.findMany({
    where: { deletedAt: null },
    include: { role: true, _count: { select: { orders: true } } },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  return (
    <div>
      <h1 className="text-4xl font-extrabold">Customers</h1>
      <ul className="mt-6 divide-y divide-line rounded-card bg-card">
        {users.map((user) => (
          <li key={user.id} className="p-4 text-sm">
            <p className="font-bold">{user.name ?? "Unnamed"} · {user.role.name}</p>
            <p>{user.email ?? user.phone} · {user._count.orders} orders · trade {user.tradeApproved ? "yes" : "no"}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
