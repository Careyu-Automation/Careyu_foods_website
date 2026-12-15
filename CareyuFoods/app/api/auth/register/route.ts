import bcrypt from "bcryptjs";
import { assertSameOrigin, clientIp } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";
import { hasDatabase, prisma } from "@/lib/db";
import { registerSchema } from "@/lib/validators";

export async function POST(req: Request) {
  if (!assertSameOrigin(req)) return Response.json({ message: "Blocked." }, { status: 403 });
  if (!(await rateLimit(`register:${clientIp(req)}`, 5, 60_000))) {
    return Response.json({ message: "Too many attempts." }, { status: 429 });
  }
  const parsed = registerSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ message: parsed.error.issues[0]?.message ?? "Check the form." }, { status: 400 });
  if (!hasDatabase()) return Response.json({ message: "Database is not connected." }, { status: 503 });
  const email = parsed.data.email.toLowerCase();
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return Response.json({ message: "An account already uses that email." }, { status: 409 });
  const role = await prisma.role.findUnique({ where: { name: "CUSTOMER" } });
  if (!role) return Response.json({ message: "Run the database seed first." }, { status: 503 });
  await prisma.user.create({
    data: {
      name: parsed.data.name,
      email,
      phone: parsed.data.phone || null,
      passwordHash: await bcrypt.hash(parsed.data.password, 12),
      roleId: role.id,
    },
  });
  return Response.json({ ok: true });
}
