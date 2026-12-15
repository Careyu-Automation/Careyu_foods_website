"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { activeLines, useCart } from "@/components/store/cart-store";
import { quoteCart } from "@/lib/pricing";
import { siteConfig } from "@/lib/siteConfig";
import { formatINR } from "@/lib/utils";
import { checkoutSchema } from "@/lib/validators";

type FormValues = z.infer<typeof checkoutSchema>;

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

export function CheckoutForm({
  email,
  shippingFlatPaise,
}: {
  email?: string | null;
  shippingFlatPaise: number | null;
}) {
  const router = useRouter();
  const lines = useCart((state) => state.lines);
  const clear = useCart((state) => state.clearActive);
  const dismissed = useCart((state) => state.couponDismissed);
  const active = activeLines(lines);
  const quote = useMemo(
    () =>
      quoteCart({
        lines: active.map((line) => ({ sku: line.sku, name: line.name, qty: line.qty, unitPricePaise: line.unitPricePaise })),
        shippingFlatPaise,
        freeDeliveryAbovePaise: siteConfig.freeDeliveryAbovePaise,
        coupon: siteConfig.offers.coupon,
        applyCoupon: !dismissed,
      }),
    [active, shippingFlatPaise, dismissed],
  );
  const form = useForm<FormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      email: email ?? "",
      phone: "",
      gstInvoice: false,
      applyCoupon: !dismissed,
      couponCode: siteConfig.offers.coupon.code,
      idempotencyKey: "",
      lines: [],
      address: { name: "", phone: "", line1: "", line2: "", city: "Chennai", state: "Tamil Nadu", pincode: "" },
    },
  });

  useEffect(() => {
    const key = sessionStorage.getItem("careyu-idem") ?? crypto.randomUUID();
    sessionStorage.setItem("careyu-idem", key);
    form.setValue("idempotencyKey", key);
  }, [form]);

  const [pending, setPending] = useState(false);
  const gst = form.watch("gstInvoice");

  async function onSubmit(values: FormValues) {
    setPending(true);
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          applyCoupon: !dismissed,
          lines: active.map((line) => ({ sku: line.sku, qty: line.qty })),
          address: { ...values.address, phone: values.phone, name: values.address.name || values.email },
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        toast.error(data.message ?? "Checkout could not start.");
        return;
      }
      sessionStorage.setItem("careyu-order-token", data.accessToken);
      if (data.demo) {
        clear();
        router.push(`/checkout/success?order=${data.orderNumber}`);
        return;
      }
      await loadRazorpay();
      const checkout = new window.Razorpay!({
        key: data.keyId,
        amount: data.amountPaise,
        currency: "INR",
        name: "CAREYU FOODS",
        description: data.orderNumber,
        order_id: data.razorpayOrderId,
        prefill: { email: values.email, contact: values.phone },
        handler: async (payload: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
          const verify = await fetch("/api/checkout/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              razorpayOrderId: payload.razorpay_order_id,
              paymentId: payload.razorpay_payment_id,
              signature: payload.razorpay_signature,
            }),
          });
          if (!verify.ok) {
            toast.error("Payment came back but we could not confirm it yet.");
            return;
          }
          clear();
          router.push(`/checkout/success?order=${data.orderNumber}`);
        },
      });
      checkout.open();
    } finally {
      setPending(false);
    }
  }

  if (active.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">Checkout</h1>
        <p className="mt-4">Your cart is empty.</p>
        <Button asChild className="mt-6"><Link href="/shop">Back to shop</Link></Button>
      </div>
    );
  }

  return (
    <form className="mx-auto grid max-w-5xl gap-8 px-4 py-10 lg:grid-cols-[1.2fr_0.8fr]" onSubmit={form.handleSubmit(onSubmit)}>
      <div className="grid gap-3">
        <h1 className="text-4xl font-extrabold sm:text-5xl">Checkout</h1>
        <p className="text-sm"><a className="underline" href="/login?next=/checkout">Sign in</a> or continue as a guest.</p>
        <input className="field" placeholder="Email" {...form.register("email")} />
        <input className="field" placeholder="Phone" {...form.register("phone")} />
        <input className="field" placeholder="Name" {...form.register("address.name")} />
        <input className="field" placeholder="Address line" {...form.register("address.line1")} />
        <input className="field" placeholder="City" {...form.register("address.city")} />
        <input className="field" placeholder="State" {...form.register("address.state")} />
        <input className="field" placeholder="Pincode" {...form.register("address.pincode")} />
        <label className="flex items-center gap-2 text-sm font-semibold">
          <input type="checkbox" {...form.register("gstInvoice")} /> GST invoice
        </label>
        {gst && <input className="field" placeholder="GSTIN" {...form.register("gstin")} />}
        <p className="text-xs text-foreground/60">MRP is inclusive of taxes. The GST rate on the invoice stays {siteConfig.gstRateLabel} until you set it.</p>
        {quote.shippingStatus === "UNCONFIGURED" && (
          <p className="rounded-2xl bg-brand-yellow/50 p-3 text-sm">Shipping is still {siteConfig.shippingChargeLabel}. Add two more boxes to cross ₹5,000, or set SHIPPING_FLAT_PAISE.</p>
        )}
        <Button type="submit" disabled={pending || quote.shippingStatus === "UNCONFIGURED"}>{pending ? "Working…" : "Pay"}</Button>
      </div>
      <aside className="h-fit rounded-card bg-card p-5 shadow-card">
        {active.map((line) => (
          <p key={line.sku} className="flex justify-between gap-3 py-1 text-sm"><span className="min-w-0">{line.qty} × {line.name}</span><span className="shrink-0">{formatINR(line.unitPricePaise * line.qty)}</span></p>
        ))}
        <p className="mt-3 flex justify-between text-sm"><span>Discount</span><span>−{formatINR(quote.discountPaise)}</span></p>
        <p className="flex justify-between text-sm"><span>Shipping</span><span>{quote.shippingStatus === "FREE" ? "Free" : quote.shippingStatus === "CHARGED" ? formatINR(quote.shippingPaise) : siteConfig.shippingChargeLabel}</span></p>
        <p className="mt-3 text-2xl font-extrabold">{formatINR(quote.totalPaise)}</p>
      </aside>
    </form>
  );
}

function loadRazorpay() {
  if (window.Razorpay) return Promise.resolve();
  return new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Razorpay failed to load"));
    document.body.appendChild(script);
  });
}
