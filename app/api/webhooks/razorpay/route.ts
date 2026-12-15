import { log } from "@/lib/logger";
import { verifyWebhookSignature } from "@/lib/signature";
import { capturePayment, markPaymentFailed } from "@/lib/services/orders";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const raw = await req.text();
  const signature = req.headers.get("x-razorpay-signature") ?? "";
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret || !verifyWebhookSignature(raw, signature, secret)) {
    return new Response("Invalid signature", { status: 400 });
  }
  const event = JSON.parse(raw) as {
    event?: string;
    payload?: { payment?: { entity?: { order_id?: string; id?: string; method?: string } } };
  };
  const payment = event.payload?.payment?.entity;
  try {
    if (event.event === "payment.captured" && payment?.order_id && payment.id) {
      await capturePayment({
        razorpayOrderId: payment.order_id,
        paymentId: payment.id,
        method: payment.method,
        raw: event,
      });
    }
    if (event.event === "payment.failed" && payment?.order_id) {
      await markPaymentFailed(payment.order_id);
    }
  } catch (error) {
    log("error", "webhook.failed", { message: error instanceof Error ? error.message : "error" });
    return Response.json({ ok: false }, { status: 500 });
  }
  return Response.json({ ok: true });
}
