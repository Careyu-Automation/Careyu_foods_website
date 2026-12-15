import { assertSameOrigin, clientIp } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";
import { createLead } from "@/lib/services/leads";
import { leadSchema, newsletterSchema } from "@/lib/validators";

async function guard(req: Request, key: string) {
  if (!assertSameOrigin(req)) return Response.json({ message: "Blocked." }, { status: 403 });
  if (!(await rateLimit(`${key}:${clientIp(req)}`, 6, 60_000))) {
    return Response.json({ message: "Too many requests." }, { status: 429 });
  }
  return null;
}

export async function POST(req: Request) {
  const blocked = await guard(req, "lead");
  if (blocked) return blocked;
  const parsed = leadSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ message: parsed.error.issues[0]?.message ?? "Check the form." }, { status: 400 });
  if (parsed.data.type !== "NEWSLETTER" && !parsed.data.phone) {
    return Response.json({ message: "Phone is required." }, { status: 400 });
  }
  const result = await createLead(parsed.data);
  if (!result.ok) return Response.json({ message: "Database is not connected." }, { status: 503 });
  return Response.json({ ok: true });
}

export async function newsletter(req: Request) {
  return POST(req);
}

void newsletterSchema;
