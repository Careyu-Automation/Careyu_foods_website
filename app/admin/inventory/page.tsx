import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { hasDatabase, prisma } from "@/lib/db";
import { can } from "@/lib/rbac";

export const dynamic = "force-dynamic";
export const metadata = { title: "Inventory" };

export default async function InventoryPage() {
  if (!hasDatabase()) return <p>Database is not connected.</p>;
  const rows = await prisma.inventoryLevel.findMany({
    include: { variant: { include: { product: true } }, location: true },
    orderBy: [{ location: { code: "asc" } }],
  });
  return (
    <div>
      <h1 className="text-4xl font-extrabold">Inventory</h1>
      <p className="mt-2 text-sm text-foreground/70">Chennai and Madurai. Available is on-hand minus reserved.</p>
      <ul className="mt-6 space-y-3">
        {rows.map((row) => (
          <li key={row.id} className="rounded-3xl bg-card p-4 text-sm">
            <p className="font-bold">{row.variant.product.name} · {row.location.name}</p>
            <p>On hand {row.qty} · Reserved {row.reserved} · Available {row.qty - row.reserved}</p>
            <form action={adjust} className="mt-2 flex flex-wrap items-center gap-2">
              <input type="hidden" name="id" value={row.id} />
              <input className="field shrink-0" style={{ width: "7rem" }} name="qty" type="number" min={0} defaultValue={row.qty} aria-label="On hand" />
              <button className="shrink-0 rounded-full bg-brand-yellow px-4 py-2 font-bold text-brand-ink" type="submit">Save</button>
            </form>
          </li>
        ))}
      </ul>
    </div>
  );
}

async function adjust(formData: FormData) {
  "use server";
  const session = await auth();
  if (!can(session?.user?.role, "inventory.manage")) return;
  const qty = Number(formData.get("qty"));
  if (!Number.isInteger(qty) || qty < 0) return;
  const id = String(formData.get("id"));
  await prisma.inventoryLevel.update({ where: { id }, data: { qty } });
  await prisma.auditLog.create({ data: { actorId: session?.user?.id, action: "inventory.adjust", entity: "InventoryLevel", entityId: id, meta: { qty } } });
  revalidatePath("/admin/inventory");
}
