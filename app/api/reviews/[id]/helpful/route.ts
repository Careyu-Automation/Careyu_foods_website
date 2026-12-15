import { createHash } from "crypto";
import { hasDatabase, prisma } from "@/lib/db";
import { clientIp } from "@/lib/http";

export async function POST(req: Request, context: { params: Promise<{ id: string }> }) {
  if (!hasDatabase()) return Response.json({ message: "Database is not connected." }, { status: 503 });
  const { id } = await context.params;
  const voterKey = createHash("sha256").update(clientIp(req)).digest("hex").slice(0, 24);
  try {
    await prisma.reviewVote.create({ data: { reviewId: id, voterKey } });
    await prisma.review.update({ where: { id }, data: { helpful: { increment: 1 } } });
  } catch {
    return Response.json({ ok: true, duplicate: true });
  }
  return Response.json({ ok: true });
}
