import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { hasDatabase, prisma } from "@/lib/db";
import { can } from "@/lib/rbac";

export const dynamic = "force-dynamic";
export const metadata = { title: "Content" };

export default async function ContentPage() {
  if (!hasDatabase()) return <p>Database is not connected.</p>;
  const block = await prisma.contentBlock.findUnique({ where: { key: "settings" } });
  const body = (block?.body ?? {}) as { announcements?: string[] };
  const text = (body.announcements ?? []).join("\n");
  return (
    <div>
      <h1 className="text-4xl font-extrabold">Announcement bar</h1>
      <form action={save} className="mt-6 grid gap-3">
        <textarea className="field" name="announcements" defaultValue={text} rows={6} />
        <button className="h-11 rounded-full bg-brand-ink font-bold text-brand-cream" type="submit">Save</button>
      </form>
    </div>
  );
}

async function save(formData: FormData) {
  "use server";
  const session = await auth();
  if (!can(session?.user?.role, "content.manage") || !hasDatabase()) return;
  const announcements = String(formData.get("announcements") || "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  const existing = await prisma.contentBlock.findUnique({ where: { key: "settings" } });
  const body = { ...(typeof existing?.body === "object" && existing.body && !Array.isArray(existing.body) ? existing.body : {}), announcements };
  await prisma.contentBlock.upsert({
    where: { key: "settings" },
    update: { body },
    create: { key: "settings", title: "Settings", body },
  });
  revalidatePath("/");
}
