"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { useCart } from "@/components/store/cart-store";
import { formatINR } from "@/lib/utils";
import type { StoreProduct } from "@/lib/types";

export function ProductCard({ product }: { product: StoreProduct }) {
  const add = useCart((state) => state.add);
  const [qty, setQty] = useState(1);
  const [hover, setHover] = useState(false);
  const image = hover && product.images[1] ? product.images[1].src : product.images[0]?.src;
  const price = product.variant.pricePaise;

  return (
    <article
      className="spotlight flex flex-col rounded-card border border-line bg-card p-3 shadow-card"
      onMouseMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        event.currentTarget.style.setProperty("--sx", `${event.clientX - rect.left}px`);
        event.currentTarget.style.setProperty("--sy", `${event.clientY - rect.top}px`);
      }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <Link href={product.enquiryOnly ? `/brands/${product.brandSlug}` : `/product/${product.slug}`} aria-label={`${product.brandName} ${product.name}`} className="relative block aspect-[4/5] overflow-hidden rounded-[20px] bg-muted">
        {product.bestseller && <span className="absolute left-3 top-3 z-10"><Badge>Bestseller</Badge></span>}
        {product.halal && <span className="absolute right-3 top-3 z-10"><Badge tone="ink">Halal</Badge></span>}
        {image && <img src={image} alt={product.images[0]?.alt ?? product.name} className="h-full w-full object-cover transition duration-500 hover:scale-105" />}
      </Link>
      <div className="flex flex-1 flex-col px-1 pb-1 pt-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-foreground/50">{product.brandName}</p>
        <Link href={`/product/${product.slug}`} className="type-product mt-1 text-lg">{product.name}</Link>
        <p className="mt-1 text-sm text-foreground/65">{product.variant.pouchGrams} g · box of {product.variant.packSize}</p>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-3">
          <p className="font-bold">{price != null ? formatINR(price) : "Ask for price list"}</p>
          {price != null && (
            <div className="flex items-center gap-1">
              <button aria-label="Decrease quantity" className="grid h-9 w-9 place-items-center rounded-full border border-line" onClick={() => setQty((value) => Math.max(1, value - 1))}>−</button>
              <span className="w-5 text-center text-sm font-bold">{qty}</span>
              <button aria-label="Increase quantity" className="grid h-9 w-9 place-items-center rounded-full border border-line" onClick={() => setQty((value) => Math.min(99, value + 1))}>+</button>
              <button
                className="ml-1 rounded-full bg-brand-ink px-3 py-2 text-xs font-semibold text-brand-cream"
                onClick={() => {
                  add({
                    sku: product.variant.sku,
                    slug: product.slug,
                    name: `${product.brandName} ${product.name}`,
                    image: product.images[0]?.src ?? "",
                    unitPricePaise: price,
                  }, qty);
                  toast.success("Added to cart");
                }}
              >
                Add
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
