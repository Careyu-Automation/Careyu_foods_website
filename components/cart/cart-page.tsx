"use client";

import Link from "next/link";
import { quoteCart } from "@/lib/pricing";
import { siteConfig } from "@/lib/siteConfig";
import { formatINR } from "@/lib/utils";
import { activeLines, savedLines, useCart } from "@/components/store/cart-store";
import { Button } from "@/components/ui/button";

export function CartPage({ shippingFlatPaise }: { shippingFlatPaise: number | null }) {
  const lines = useCart((s) => s.lines);
  const setQty = useCart((s) => s.setQty);
  const saveForLater = useCart((s) => s.saveForLater);
  const dismissed = useCart((s) => s.couponDismissed);
  const active = activeLines(lines);
  const saved = savedLines(lines);
  const quote = quoteCart({
    lines: active.map((line) => ({ sku: line.sku, name: line.name, qty: line.qty, unitPricePaise: line.unitPricePaise })),
    shippingFlatPaise,
    freeDeliveryAbovePaise: siteConfig.freeDeliveryAbovePaise,
    coupon: siteConfig.offers.coupon,
    applyCoupon: !dismissed,
  });
  const progress = Math.min(100, (quote.subtotalPaise / siteConfig.freeDeliveryAbovePaise) * 100);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-4xl font-extrabold sm:text-5xl">Cart</h1>
      <div className="mt-6 h-2 overflow-hidden rounded-full bg-muted">
        <div className="h-full bg-brand-yellow" style={{ width: `${progress}%` }} />
      </div>
      <p className="mt-2 text-sm">{quote.shippingStatus === "FREE" ? "Delivery is free on this cart." : `${formatINR(quote.freeDeliveryRemainingPaise)} until free delivery.`}</p>
      <ul className="mt-6 divide-y divide-line">
        {active.map((line) => (
          <li key={line.sku} className="grid grid-cols-[4rem_minmax(0,1fr)] gap-3 py-4">
            <img src={line.image} alt="" className="h-20 w-16 rounded-2xl bg-muted object-cover" />
            <div className="min-w-0">
              <div className="flex items-start justify-between gap-3">
                <p className="font-bold">{line.name}</p>
                <p className="shrink-0 font-bold">{formatINR(line.unitPricePaise * line.qty)}</p>
              </div>
              <p>{formatINR(line.unitPricePaise)}</p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <button className="grid h-9 w-9 place-items-center rounded-full border border-line" aria-label="Decrease" onClick={() => setQty(line.sku, line.qty - 1)}>−</button>
                <span className="w-6 text-center">{line.qty}</span>
                <button className="grid h-9 w-9 place-items-center rounded-full border border-line" aria-label="Increase" onClick={() => setQty(line.sku, Math.min(99, line.qty + 1))}>+</button>
                <button className="text-sm underline" onClick={() => saveForLater(line.sku, true)}>Save for later</button>
              </div>
            </div>
          </li>
        ))}
      </ul>
      {quote.couponCode && <p className="mt-4 rounded-2xl bg-brand-yellow/40 px-3 py-2 text-sm font-semibold">{quote.couponCode} applied · −{formatINR(quote.discountPaise)}</p>}
      <p className="mt-4 text-2xl font-extrabold">Total {formatINR(quote.totalPaise)}</p>
      <Button asChild className="mt-4" disabled={active.length === 0}><Link href="/checkout">Checkout</Link></Button>
      {saved.length > 0 && (
        <div className="mt-8">
          <h2 className="text-xl font-extrabold">Saved for later</h2>
          {saved.map((line) => (
            <div key={line.sku} className="flex items-center justify-between gap-3 py-2">
              <span className="min-w-0">{line.name}</span>
              <button className="underline" onClick={() => saveForLater(line.sku, false)}>Move to cart</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
