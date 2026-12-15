import Link from "next/link";
import { auth } from "@/auth";
import { hasDatabase, prisma } from "@/lib/db";

export const metadata = { title: "Wishlist" };

export default async function WishlistPage() {
  const session = await auth();
  if (!session?.user?.id || !hasDatabase()) return <p>Sign in with the database connected to keep a wishlist.</p>;
  const rows = await prisma.wishlist.findMany({
    where: { userId: session.user.id },
    include: { product: true },
  });
  return (
    <div>
      <h1 className="text-4xl font-extrabold">Wishlist</h1>
      <ul className="mt-4 space-y-2">
        {rows.map((row) => (
          <li key={row.id}><Link className="font-semibold underline" href={`/product/${row.product.slug}`}>{row.product.name}</Link></li>
        ))}
        {rows.length === 0 && <li>Nothing saved yet. Open a Cornista box and use Save.</li>}
      </ul>
    </div>
  );
}
