import { auth } from "@/auth";
import { hasDatabase, prisma } from "@/lib/db";
import { redirect } from "next/navigation";

export const metadata = { title: "Addresses" };

export default async function AddressesPage() {
  const session = await auth();
  if (!session?.user?.id || !hasDatabase()) return <p>Connect the database to save addresses.</p>;
  const addresses = await prisma.address.findMany({
    where: { userId: session.user.id, deletedAt: null },
    orderBy: { createdAt: "desc" },
  });
  return (
    <div>
      <h1 className="text-4xl font-extrabold">Addresses</h1>
      <ul className="mt-4 space-y-3">
        {addresses.map((address) => (
          <li key={address.id} className="rounded-3xl border border-line p-4 text-sm">
            <p className="font-bold">{address.name} {address.isDefault ? "· default" : ""}</p>
            <p>{address.line1}, {address.city} {address.pincode}</p>
          </li>
        ))}
        {addresses.length === 0 && <li>No saved addresses yet. Checkout can still take a guest address.</li>}
      </ul>
      <form className="mt-6 grid gap-2" action={saveAddress}>
        <input className="field" name="name" placeholder="Name" required />
        <input className="field" name="phone" placeholder="Phone" required />
        <input className="field" name="line1" placeholder="Address" required />
        <input className="field" name="city" placeholder="City" required />
        <input className="field" name="state" placeholder="State" required />
        <input className="field" name="pincode" placeholder="Pincode" required />
        <button className="h-11 rounded-full bg-brand-red font-bold text-brand-cream" type="submit">Save address</button>
      </form>
    </div>
  );
}

async function saveAddress(formData: FormData) {
  "use server";
  const { auth } = await import("@/auth");
  const { hasDatabase, prisma } = await import("@/lib/db");
  const { addressSchema } = await import("@/lib/validators");
  const session = await auth();
  if (!session?.user?.id || !hasDatabase()) redirect("/login");
  const parsed = addressSchema.safeParse({
    name: formData.get("name"),
    phone: formData.get("phone"),
    line1: formData.get("line1"),
    city: formData.get("city"),
    state: formData.get("state"),
    pincode: formData.get("pincode"),
  });
  if (!parsed.success) return;
  await prisma.address.create({
    data: { ...parsed.data, line2: parsed.data.line2 || null, userId: session.user.id },
  });
}
