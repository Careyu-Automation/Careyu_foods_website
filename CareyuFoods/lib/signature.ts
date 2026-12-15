import { createHmac, timingSafeEqual } from "crypto";

export function signHmacSha256(payload: string, secret: string) {
  return createHmac("sha256", secret).update(payload).digest("hex");
}

export function safeEqualHex(a: string, b: string) {
  if (!a || !b) return false;
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

/** Razorpay payment signature: HMAC of `order_id|payment_id`. */
export function verifyPaymentSignature(
  orderId: string,
  paymentId: string,
  signature: string,
  secret: string,
) {
  if (!orderId || !paymentId || !signature || !secret) return false;
  const expected = signHmacSha256(`${orderId}|${paymentId}`, secret);
  return safeEqualHex(expected, signature);
}

/** Razorpay webhook: HMAC of the raw request body. */
export function verifyWebhookSignature(rawBody: string, signature: string, secret: string) {
  if (!rawBody || !signature || !secret) return false;
  const expected = signHmacSha256(rawBody, secret);
  return safeEqualHex(expected, signature);
}
