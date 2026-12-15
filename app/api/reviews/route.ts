import { assertSameOrigin, clientIp, plainText } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";
import { hasDatabase, prisma } from "@/lib/db";
import { reviewSchema } from "@/lib/validators";
import { auth } from "@/auth";

export async function POST(req: Request) {
  if (!assertSameOrigin(req)) return Response.json({ message: "Blocked." }, { status: 403 });
  if (!(await rateLimit(`review:${clientIp(req)}`, 5, 60_000))) {
    return Response.json({ message: "Too many reviews." }, { status: 429 });
  }
  const parsed = reviewSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ message: "Check the review." }, { status: 400 });
  if (!hasDatabase()) return Response.json({ message: "Database is not connected." }, { status: 503 });
  const product = await prisma.product.findUnique({ where: { slug: parsed.data.productSlug } });
  if (!product) return Response.json({ message: "Unknown product." }, { status: 404 });
  const session = await auth();
  await prisma.review.create({
    data: {
      productId: product.id,
      userId: session?.user?.id,
      author: plainText(parsed.data.author, 80),
      rating: parsed.data.rating,
      title: parsed.data.title ? plainText(parsed.data.title, 120) : null,
      body: plainText(parsed.data.body, 2000),
      status: "PENDING",
    },
  });
  return Response.json({ ok: true });
}
