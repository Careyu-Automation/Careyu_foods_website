"use client";

import Link from "next/link";
import { X } from "lucide-react";
import { quoteCart } from "@/lib/pricing";
import { siteConfig } from "@/lib/siteConfig";
import { formatINR } from "@/lib/utils";
import { activeLines, savedLines, useCart } from "@/components/store/cart-store";
import { Button } from "@/components/ui/button";

export function CartDrawer({ shippingFlatPaise }: { shippingFlatPaise: number | null }) {
  const open = useCart((state) => state.open);
  const setOpen = useCart((state) => state.setOpen);
  const lines = useCart((state) => state.lines);
  const setQty = useCart((state) => state.setQty);
  const saveForLater = useCart((state) => state.saveForLater);
  const remove = useCart((state) => state.remove);
  const dismissed = useCart((state) => state.couponDismissed);
  const dismissCoupon = useCart((state) => state.dismissCoupon);
  const active = activeLines(lines);
  const saved = savedLines(lines);
  const quote = quoteCart({
    lines: active.map((line) => ({
      sku: line.sku,
      name: line.name,
      qty: line.qty,
      unitPricePaise: line.unitPricePaise,
    })),
    shippingFlatPaise,
    freeDeliveryAbovePaise: siteConfig.freeDeliveryAbovePaise,
    coupon: siteConfig.offers.coupon,
    applyCoupon: !dismissed,
  });
  const progress = Math.min(100, (quote.subtotalPaise / siteConfig.freeDeliveryAbovePaise) * 100);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[80] flex justify-end bg-brand-ink/40" role="presentation" onClick={() => setOpen(false)}>
      <aside
        role="dialog"
        aria-label="Cart"
        className="flex h-full w-full max-w-md flex-col bg-background shadow-lift animate-in slide-in-from-right duration-300"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="text-xl font-extrabold">Your box</h2>
          <button aria-label="Close cart" className="grid h-11 w-11 place-items-center rounded-full hover:bg-muted" onClick={() => setOpen(false)}>
            <X />
          </button>
        </div>
        <div className="border-b border-line px-5 py-4">
          <div className="mb-2 flex flex-wrap justify-between gap-1 text-xs font-semibold">
            <span>{quote.shippingStatus === "FREE" ? "Free delivery unlocked" : `${formatINR(quote.freeDeliveryRemainingPaise)} to free delivery`}</span>
            <span>₹5,000</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-brand-yellow transition-all" style={{ width: `${progress}%` }} />
          </div>
        </div>
        <div className="flex-1 space-y-4 overflow-auto px-5 py-4">
          {active.length === 0 && <p className="text-sm text-foreground/70">The cart is empty. Cornista boxes start at {formatINR(siteConfig.boxMrpPaise)}.</p>}
          {active.map((line) => (
            <div key={line.sku} className="flex gap-3">
              <img src={line.image} alt="" className="h-20 w-16 rounded-2xl bg-muted object-cover" />
              <div className="min-w-0 flex-1">
                <p className="font-bold">{line.name}</p>
                <p className="text-sm">{formatINR(line.unitPricePaise)}</p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <button className="grid h-9 w-9 place-items-center rounded-full border border-line" aria-label={`Decrease ${line.name}`} onClick={() => setQty(line.sku, line.qty - 1)}>−</button>
                  <span className="w-6 text-center text-sm font-bold">{line.qty}</span>
                  <button className="grid h-9 w-9 place-items-center rounded-full border border-line" aria-label={`Increase ${line.name}`} onClick={() => setQty(line.sku, line.qty + 1)}>+</button>
                  <button className="ml-auto text-xs font-semibold underline" onClick={() => saveForLater(line.sku, true)}>Save</button>
                </div>
              </div>
            </div>
          ))}
          {quote.couponCode && (
            <div className="flex items-center justify-between rounded-2xl bg-brand-yellow/40 px-3 py-2 text-sm font-semibold">
              <span>{quote.couponCode} · 5% off</span>
              <button onClick={dismissCoupon}>Remove</button>
            </div>
          )}
          {!quote.couponCode && active.length > 0 && (
            <p className="rounded-2xl bg-muted px-3 py-2 text-sm">Add another box to unlock BUY2GET5.</p>
          )}
          {saved.length > 0 && (
            <div>
              <p className="mb-2 text-sm font-bold">Saved for later</p>
              {saved.map((line) => (
                <div key={line.sku} className="flex items-center justify-between gap-3 py-2 text-sm">
                  <span className="min-w-0">{line.name}</span>
                  <button className="font-semibold underline" onClick={() => saveForLater(line.sku, false)}>Move to cart</button>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="border-t border-line p-5">
          <div className="mb-1 flex justify-between text-sm"><span>Subtotal</span><span>{formatINR(quote.subtotalPaise)}</span></div>
          <div className="mb-1 flex justify-between text-sm"><span>Discount</span><span>−{formatINR(quote.discountPaise)}</span></div>
          <div className="mb-3 flex justify-between text-sm">
            <span>Shipping</span>
            <span>{quote.shippingStatus === "FREE" ? "Free" : quote.shippingStatus === "CHARGED" ? formatINR(quote.shippingPaise) : siteConfig.shippingChargeLabel}</span>
          </div>
          <p className="mb-3 text-lg font-extrabold">Total {formatINR(quote.totalPaise)}</p>
          <div className="grid grid-cols-2 gap-2">
            <Button variant="outline" asChild><Link href="/cart" onClick={() => setOpen(false)}>View cart</Link></Button>
            <Button asChild disabled={active.length === 0}><Link href="/checkout" onClick={() => setOpen(false)}>Checkout</Link></Button>
          </div>
          {active.length > 0 && (
            <button className="mt-3 text-xs underline" onClick={() => active.forEach((line) => remove(line.sku))}>Clear cart</button>
          )}
        </div>
      </aside>
    </div>
  );
}
