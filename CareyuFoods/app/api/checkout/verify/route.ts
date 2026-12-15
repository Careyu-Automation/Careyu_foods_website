import { assertSameOrigin } from "@/lib/http";
import { OrderError, capturePayment } from "@/lib/services/orders";
import { z } from "zod";

export const runtime = "nodejs";

const schema = z.object({
  razorpayOrderId: z.string().min(3),
  paymentId: z.string().min(3),
  signature: z.string().min(8),
});

export async function POST(req: Request) {
  if (!assertSameOrigin(req)) return Response.json({ message: "Blocked." }, { status: 403 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ message: "Missing payment fields." }, { status: 400 });
  try {
    const order = await capturePayment(parsed.data);
    return Response.json({ ok: true, orderNumber: order.orderNumber });
  } catch (error) {
    const message = error instanceof OrderError ? error.message : "Could not verify payment.";
    return Response.json({ message }, { status: 400 });
  }
}
