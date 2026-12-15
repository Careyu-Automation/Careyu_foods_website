import Link from "next/link";
import { auth } from "@/auth";
import { redirect } from "next/navigation";

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login?next=/account");
  return (
    <div className="mx-auto grid max-w-5xl gap-8 px-4 py-10 md:grid-cols-[200px_1fr]">
      <aside className="flex gap-2 overflow-x-auto pb-1 md:flex-col md:overflow-visible">
        <Link className="shrink-0 rounded-full bg-muted px-4 py-2 text-sm font-semibold" href="/account">Overview</Link>
        <Link className="shrink-0 rounded-full bg-muted px-4 py-2 text-sm font-semibold" href="/account/orders">Orders</Link>
        <Link className="shrink-0 rounded-full bg-muted px-4 py-2 text-sm font-semibold" href="/account/addresses">Addresses</Link>
        <Link className="shrink-0 rounded-full bg-muted px-4 py-2 text-sm font-semibold" href="/account/wishlist">Wishlist</Link>
      </aside>
      <div>{children}</div>
    </div>
  );
}
