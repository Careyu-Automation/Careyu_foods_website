import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { hasDatabase, prisma } from "@/lib/db";
import { can } from "@/lib/rbac";
import type { LeadStatus } from "@prisma/client";

export const dynamic = "force-dynamic";
export const metadata = { title: "Leads" };

const statuses: LeadStatus[] = ["NEW", "CONTACTED", "QUOTED", "WON", "LOST"];

export default async function LeadsPage() {
  if (!hasDatabase()) return <p>Database is not connected.</p>;
  const [leads, staff] = await Promise.all([
    prisma.lead.findMany({ orderBy: { createdAt: "desc" }, take: 80, include: { assignee: true } }),
    prisma.user.findMany({ where: { role: { name: { in: ["OWNER", "STAFF", "SALES"] } }, deletedAt: null } }),
  ]);
  return (
    <div>
      <h1 className="text-4xl font-extrabold">Leads</h1>
      <ul className="mt-6 space-y-4">
        {leads.map((lead) => (
          <li key={lead.id} className="rounded-card bg-card p-4 text-sm">
            <p className="font-bold">{lead.name} · {lead.type} · {lead.status}</p>
            <p>{lead.phone} · {lead.city} · {lead.businessType}</p>
            <p>{lead.interest || lead.message}</p>
            <form action={updateLead} className="mt-3 flex flex-wrap gap-2">
              <input type="hidden" name="id" value={lead.id} />
              <select className="field max-w-40" name="status" defaultValue={lead.status} aria-label="Lead status">
                {statuses.map((status) => <option key={status}>{status}</option>)}
              </select>
              <select className="field max-w-48" name="assigneeId" defaultValue={lead.assigneeId ?? ""} aria-label="Assignee">
                <option value="">Unassigned</option>
                {staff.map((person) => <option key={person.id} value={person.id}>{person.name ?? person.email}</option>)}
              </select>
              <input className="field" name="note" placeholder="Note" />
              <button className="rounded-full bg-brand-ink px-4 font-bold text-brand-cream" type="submit">Save</button>
            </form>
          </li>
        ))}
      </ul>
    </div>
  );
}

async function updateLead(formData: FormData) {
  "use server";
  const session = await auth();
  if (!can(session?.user?.role, "leads.manage") || !hasDatabase()) return;
  const id = String(formData.get("id"));
  const status = String(formData.get("status")) as LeadStatus;
  const assigneeId = String(formData.get("assigneeId") || "") || null;
  const note = String(formData.get("note") || "");
  await prisma.lead.update({ where: { id }, data: { status, assigneeId } });
  if (note) await prisma.leadNote.create({ data: { leadId: id, authorId: session?.user?.id, body: note } });
  if (status === "WON") {
    const lead = await prisma.lead.findUnique({ where: { id } });
    if (lead?.email) {
      const user = await prisma.user.findUnique({ where: { email: lead.email } });
      const stockist = await prisma.role.findUnique({ where: { name: "STOCKIST" } });
      if (user && stockist) {
        await prisma.user.update({ where: { id: user.id }, data: { roleId: stockist.id, tradeApproved: true } });
      }
    }
  }
  await prisma.auditLog.create({ data: { actorId: session?.user?.id, action: "lead.update", entity: "Lead", entityId: id, meta: { status } } });
  revalidatePath("/admin/leads");
}
