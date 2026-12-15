import Link from "next/link";
import { auth } from "@/auth";
import { isStaffRole } from "@/lib/rbac";
import { redirect } from "next/navigation";

const links = [
  ["Dashboard", "/admin"],
  ["Products", "/admin/products"],
  ["Inventory", "/admin/inventory"],
  ["Orders", "/admin/orders"],
  ["Customers", "/admin/customers"],
  ["Discounts", "/admin/discounts"],
  ["Leads", "/admin/leads"],
  ["Reviews", "/admin/reviews"],
  ["Content", "/admin/content"],
  ["Settings", "/admin/settings"],
  ["Audit", "/admin/audit"],
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!isStaffRole(session?.user?.role)) redirect("/login?next=/admin");
  return (
    <div className="min-h-screen bg-muted text-foreground md:grid md:grid-cols-[220px_1fr]">
      <aside className="bg-brand-ink p-4 text-brand-cream">
        <p className="px-2 text-xs font-bold uppercase tracking-[0.18em] text-brand-yellow">Careyu</p>
        <nav className="mt-4 flex gap-1 overflow-x-auto pb-1 md:grid md:overflow-visible">
          {links.map(([label, href]) => (
            <Link key={href} href={href} className="type-ui shrink-0 rounded-full px-3 py-2 text-sm hover:bg-white/10">
              {label}
            </Link>
          ))}
        </nav>
        <Link href="/" className="mt-4 block px-3 text-xs underline md:mt-6">Back to shop</Link>
      </aside>
      <div className="min-w-0 p-4 md:p-6">{children}</div>
    </div>
  );
}
