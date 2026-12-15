import { describe, expect, it } from "vitest";
import { signHmacSha256, verifyPaymentSignature, verifyWebhookSignature } from "@/lib/signature";

describe("razorpay signatures", () => {
  it("accepts a payment signature and rejects a tampered one", () => {
    const secret = "test-secret";
    const signature = signHmacSha256("order_1|pay_1", secret);
    expect(verifyPaymentSignature("order_1", "pay_1", signature, secret)).toBe(true);
    expect(verifyPaymentSignature("order_1", "pay_2", signature, secret)).toBe(false);
  });

  it("checks the webhook against the raw body", () => {
    const secret = "whsec";
    const body = JSON.stringify({ event: "payment.captured" });
    const signature = signHmacSha256(body, secret);
    expect(verifyWebhookSignature(body, signature, secret)).toBe(true);
    expect(verifyWebhookSignature(body + " ", signature, secret)).toBe(false);
  });
});
