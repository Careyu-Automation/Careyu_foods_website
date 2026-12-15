import { auth } from "@/auth";
import { hasDatabase, prisma } from "@/lib/db";
import { can } from "@/lib/rbac";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Audit" };

export default async function AuditPage() {
  const session = await auth();
  if (!can(session?.user?.role, "audit.view")) return <p>Only the owner can read the audit log.</p>;
  if (!hasDatabase()) return <p>Database is not connected.</p>;
  const rows = await prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 100, include: { actor: true } });
  return (
    <div>
      <h1 className="text-4xl font-extrabold">Audit log</h1>
      <ul className="mt-6 divide-y divide-line rounded-card bg-card text-sm">
        {rows.map((row) => (
          <li key={row.id} className="p-4">
            <p className="font-bold">{row.action}</p>
            <p>{row.entity} {row.entityId} · {row.actor?.email ?? "system"} · {formatDate(row.createdAt)}</p>
          </li>
        ))}
        {rows.length === 0 && <li className="p-4">No admin actions yet.</li>}
      </ul>
    </div>
  );
}
