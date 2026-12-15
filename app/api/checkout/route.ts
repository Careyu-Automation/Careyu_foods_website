import { auth } from "@/auth";
import { assertSameOrigin, clientIp } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";
import { log } from "@/lib/logger";
import { OrderError, createCheckout } from "@/lib/services/orders";
import { checkoutSchema } from "@/lib/validators";

export const runtime = "nodejs";

export async function POST(req: Request) {
  if (!assertSameOrigin(req)) return Response.json({ message: "Blocked." }, { status: 403 });
  const ip = clientIp(req);
  if (!(await rateLimit(`checkout:${ip}`, 8, 60_000))) {
    return Response.json({ message: "Too many checkout attempts. Wait a minute." }, { status: 429 });
  }
  const json = await req.json().catch(() => null);
  const parsed = checkoutSchema.safeParse(json);
  if (!parsed.success) {
    return Response.json({ message: parsed.error.issues[0]?.message ?? "Check the form." }, { status: 400 });
  }
  try {
    const session = await auth();
    const order = await createCheckout(parsed.data, session?.user?.id);
    return Response.json(order);
  } catch (error) {
    if (error instanceof OrderError) {
      return Response.json({ message: error.message, code: error.code }, { status: 409 });
    }
    log("error", "checkout.failed", { message: error instanceof Error ? error.message : "error" });
    return Response.json({ message: "Could not create the order." }, { status: 500 });
  }
}
