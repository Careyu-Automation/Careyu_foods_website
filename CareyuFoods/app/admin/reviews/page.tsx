import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { hasDatabase, prisma } from "@/lib/db";
import { can } from "@/lib/rbac";
import type { ReviewStatus } from "@prisma/client";

export const dynamic = "force-dynamic";
export const metadata = { title: "Reviews" };

export default async function ReviewsAdmin() {
  if (!hasDatabase()) return <p>Database is not connected.</p>;
  const reviews = await prisma.review.findMany({ orderBy: { createdAt: "desc" }, include: { product: true }, take: 50 });
  return (
    <div>
      <h1 className="text-4xl font-extrabold">Reviews</h1>
      <ul className="mt-6 space-y-3">
        {reviews.map((review) => (
          <li key={review.id} className="rounded-3xl bg-card p-4 text-sm">
            <p className="font-bold">{review.product.name} · {review.rating}/5 · {review.status}</p>
            <p>{review.author}: {review.body}</p>
            <form action={moderate} className="mt-2 flex flex-wrap gap-2">
              <input type="hidden" name="id" value={review.id} />
              <button name="status" value="APPROVED" className="rounded-full bg-brand-yellow px-3 py-1 font-bold">Approve</button>
              <button name="status" value="REJECTED" className="rounded-full bg-brand-red px-3 py-1 font-bold text-brand-cream">Reject</button>
            </form>
          </li>
        ))}
        {reviews.length === 0 && <li>No reviews yet.</li>}
      </ul>
    </div>
  );
}

async function moderate(formData: FormData) {
  "use server";
  const session = await auth();
  if (!can(session?.user?.role, "reviews.moderate")) return;
  const id = String(formData.get("id"));
  const status = String(formData.get("status")) as ReviewStatus;
  await prisma.review.update({ where: { id }, data: { status } });
  revalidatePath("/admin/reviews");
}
