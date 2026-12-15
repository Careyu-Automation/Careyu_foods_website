import { revalidatePath, revalidateTag } from "next/cache";
import { auth } from "@/auth";
import { hasDatabase, prisma } from "@/lib/db";
import { can } from "@/lib/rbac";
import { formatINR } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Products" };

export default async function ProductsAdmin() {
  if (!hasDatabase()) return <p>Database is not connected.</p>;
  const products = await prisma.product.findMany({
    where: { deletedAt: null },
    include: { variants: true, brand: true },
    orderBy: { name: "asc" },
  });
  return (
    <div>
      <h1 className="text-4xl font-extrabold">Products</h1>
      <ul className="mt-6 divide-y divide-line rounded-card bg-card">
        {products.map((product) => (
          <li key={product.id} className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
            <div>
              <p className="font-bold">{product.brand.name} {product.name}</p>
              <p>{product.variants[0]?.sku} · {product.variants[0]?.pricePaise != null ? formatINR(product.variants[0].pricePaise) : "Enquiry"} · {product.published ? "Published" : "Hidden"}</p>
            </div>
            <form action={togglePublished}>
              <input type="hidden" name="id" value={product.id} />
              <input type="hidden" name="published" value={product.published ? "0" : "1"} />
              <button className="rounded-full bg-brand-ink px-3 py-2 text-xs font-bold text-brand-cream" type="submit">
                {product.published ? "Hide" : "Publish"}
              </button>
            </form>
          </li>
        ))}
      </ul>
    </div>
  );
}

async function togglePublished(formData: FormData) {
  "use server";
  const session = await auth();
  if (!can(session?.user?.role, "products.manage") || !hasDatabase()) return;
  const id = String(formData.get("id"));
  await prisma.product.update({ where: { id }, data: { published: formData.get("published") === "1" } });
  await prisma.auditLog.create({
    data: { actorId: session?.user?.id, action: "product.publish", entity: "Product", entityId: id },
  });
  revalidateTag("products");
  revalidatePath("/admin/products");
}
