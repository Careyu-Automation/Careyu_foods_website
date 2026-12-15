import { assertSameOrigin, clientIp } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";
import { createLead } from "@/lib/services/leads";
import { newsletterSchema } from "@/lib/validators";

export async function POST(req: Request) {
  if (!assertSameOrigin(req)) return Response.json({ message: "Blocked." }, { status: 403 });
  if (!(await rateLimit(`news:${clientIp(req)}`, 6, 60_000))) {
    return Response.json({ message: "Too many requests." }, { status: 429 });
  }
  const parsed = newsletterSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ message: "Enter a valid email." }, { status: 400 });
  const result = await createLead({
    type: "NEWSLETTER",
    name: parsed.data.email,
    email: parsed.data.email,
    phone: "",
    website: parsed.data.website,
  });
  if (!result.ok) return Response.json({ message: "Database is not connected." }, { status: 503 });
  return Response.json({ ok: true });
}
