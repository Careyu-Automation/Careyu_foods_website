import { hasDatabase, prisma } from "@/lib/db";

export async function GET() {
  let db = false;
  if (hasDatabase()) {
    try {
      await prisma.$queryRaw`SELECT 1`;
      db = true;
    } catch {
      db = false;
    }
  }
  return Response.json({ ok: true, db });
}
