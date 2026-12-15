"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { AccordionList } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useCart } from "@/components/store/cart-store";
import { formatINR, gramsLabel } from "@/lib/utils";
import { siteConfig } from "@/lib/siteConfig";
import type { StoreProduct, StoreReview } from "@/lib/types";

export function ProductView({
  product,
  siblings,
  reviews,
}: {
  product: StoreProduct;
  siblings: StoreProduct[];
  reviews: StoreReview[];
}) {
  const add = useCart((state) => state.add);
  const [frame, setFrame] = useState(0);
  const [qty, setQty] = useState(1);
  const [spin, setSpin] = useState(0);
  const [zoom, setZoom] = useState({ x: 50, y: 50, on: false });
  const [pin, setPin] = useState("");
  const [pinNote, setPinNote] = useState("");
  const [showBar, setShowBar] = useState(false);
  const price = product.variant.pricePaise;

  useEffect(() => {
    const node = document.getElementById("buy-box");
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setShowBar(!entry?.isIntersecting));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  function addBox() {
    if (price == null) return;
    add(
      {
        sku: product.variant.sku,
        slug: product.slug,
        name: `${product.brandName} ${product.name}`,
        image: product.images[0]?.src ?? "",
        unitPricePaise: price,
      },
      qty,
    );
    toast.success("Added to cart");
  }

  return (
    <article className="mx-auto grid min-w-0 max-w-6xl gap-10 px-4 py-10 pb-28 lg:grid-cols-2 lg:pb-10">
      <div className="min-w-0">
        <div
          className="overflow-hidden rounded-card bg-muted"
          onMouseMove={(event) => {
            const rect = event.currentTarget.getBoundingClientRect();
            setZoom({
              x: ((event.clientX - rect.left) / rect.width) * 100,
              y: ((event.clientY - rect.top) / rect.height) * 100,
              on: true,
            });
          }}
          onMouseLeave={() => setZoom((value) => ({ ...value, on: false }))}
          onPointerDown={(event) => {
            const start = event.clientX;
            const startSpin = spin;
            const move = (ev: PointerEvent) => setSpin(startSpin + (ev.clientX - start) / 2);
            const up = () => {
              window.removeEventListener("pointermove", move);
              window.removeEventListener("pointerup", up);
            };
            window.addEventListener("pointermove", move);
            window.addEventListener("pointerup", up);
          }}
        >
          <img
            src={product.images[frame]?.src}
            alt={product.images[frame]?.alt ?? product.name}
            className="aspect-[4/5] w-full object-cover"
            style={{
              transform: `rotateY(${spin}deg) scale(${zoom.on ? 1.35 : 1})`,
              transformOrigin: `${zoom.x}% ${zoom.y}%`,
            }}
          />
        </div>
        <div className="mt-3 flex gap-2">
          {product.images.map((image, index) => (
            <button key={image.src} aria-label={`Show photo ${index + 1} of ${product.name}`} onClick={() => setFrame(index)} className="h-16 w-14 overflow-hidden rounded-2xl border border-line">
              <img src={image.src} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs text-foreground/60">Drag the picture to spin the illustration. Drop real pack frames into this gallery when you have them.</p>
      </div>
      <div className="min-w-0">
        <div className="flex gap-2">
          {product.bestseller && <Badge>Bestseller</Badge>}
          {product.halal && <Badge tone="ink">Halal</Badge>}
        </div>
        <p className="type-label mt-3 text-sm uppercase">{product.brandName}</p>
        <h1 className="type-product mt-1 text-4xl sm:text-5xl">{product.name}</h1>
        <p className="mt-4 text-lg leading-7 text-foreground/75">{product.description}</p>
        <p className="type-tech mt-2 text-sm">EAN {product.variant.ean} · SKU {product.variant.sku}</p>
        {price != null && <p className="mt-4 text-3xl font-extrabold">{formatINR(price)} <span className="mt-1 block text-base font-semibold text-foreground/60 sm:mt-0 sm:inline">/ box · {formatINR(siteConfig.pouchMrpPaise)} a pouch</span></p>}
        <div className="mt-4 flex flex-wrap gap-2">
          {siblings.map((item) => (
            <Link key={item.slug} href={`/product/${item.slug}`} className={`rounded-full px-3 py-2 text-sm font-semibold ${item.slug === product.slug ? "bg-brand-ink text-brand-cream" : "bg-muted"}`}>
              {item.name}
            </Link>
          ))}
        </div>
        <div id="buy-box" className="mt-6 flex items-center gap-3">
          <button className="grid h-11 w-11 place-items-center rounded-full border border-line" onClick={() => setQty((value) => Math.max(1, value - 1))} aria-label="Decrease">−</button>
          <span className="w-6 text-center font-bold">{qty}</span>
          <button className="grid h-11 w-11 place-items-center rounded-full border border-line" onClick={() => setQty((value) => value + 1)} aria-label="Increase">+</button>
          <Button onClick={addBox}>Add to cart</Button>
        </div>
        <div className="mt-6 rounded-card bg-brand-yellow/40 p-4 text-sm font-semibold">
          Free delivery above ₹5,000. Buy 2 boxes and BUY2GET5 takes 5% off.
        </div>
        <form
          className="mt-4 flex gap-2"
          onSubmit={async (event) => {
            event.preventDefault();
            const response = await fetch(`/api/pincode?pin=${pin}`);
            const data = (await response.json()) as { message: string };
            setPinNote(data.message);
          }}
        >
          <label className="sr-only" htmlFor="pin">Pincode</label>
          <input id="pin" className="field min-w-0 flex-1" inputMode="numeric" maxLength={6} placeholder="Check a pincode" value={pin} onChange={(event) => setPin(event.target.value)} />
          <Button type="submit" variant="outline">Check</Button>
        </form>
        {pinNote && <p className="mt-2 text-sm">{pinNote}</p>}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            ["Energy", product.variant.kcal != null ? `${product.variant.kcal} kcal` : "—"],
            ["Fat", gramsLabel(product.variant.fatTimes10)],
            ["Sugars", gramsLabel(product.variant.sugarsTimes10)],
            ["Sodium", product.variant.sodiumMg != null ? `${product.variant.sodiumMg} mg` : "—"],
          ].map(([label, value]) => (
            <div key={label} className="rounded-3xl bg-muted p-3">
              <p className="type-label text-xs uppercase">{label}</p>
              <p className="type-tech text-base">{value}</p>
            </div>
          ))}
        </div>
        <p className="mt-2 text-xs text-foreground/60">Per pouch, as published. Not a full nutrition panel.</p>
        <div className="mt-6">
          <AccordionList
            items={[
              { id: "ingredients", title: "Ingredients", body: product.ingredients },
              { id: "allergens", title: "Allergens", body: product.allergens },
              { id: "origin", title: "Origin", body: `${product.manufacturer}. Imported by ${product.importer}.` },
            ]}
          />
        </div>
        <section className="mt-8">
          <h2 className="text-2xl font-extrabold">Reviews</h2>
          {reviews.length === 0 && <p className="mt-2 text-sm text-foreground/70">No approved reviews yet.</p>}
          <ul className="mt-3 space-y-3">
            {reviews.map((review) => (
              <li key={review.id} className="rounded-3xl border border-line p-4">
                <p className="font-bold">{review.author} · {review.rating}/5</p>
                <p className="text-sm">{review.body}</p>
                <button
                  className="mt-2 text-xs font-semibold underline"
                  onClick={async () => {
                    await fetch(`/api/reviews/${review.id}/helpful`, { method: "POST" });
                    toast.success("Noted");
                  }}
                >
                  Helpful ({review.helpful})
                </button>
              </li>
            ))}
          </ul>
          <ReviewForm slug={product.slug} />
        </section>
        <section className="mt-8">
          <h2 className="text-2xl font-extrabold">Frequently bought together</h2>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {siblings.filter((item) => item.slug !== product.slug).map((item) => (
              <Link key={item.slug} href={`/product/${item.slug}`} className="min-w-0 rounded-3xl bg-muted p-3">
                <img src={item.images[0]?.src} alt="" className="aspect-square w-full object-cover" />
                <p className="mt-2 font-bold">{item.name}</p>
              </Link>
            ))}
          </div>
        </section>
      </div>
      {showBar && price != null && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-background/95 px-4 py-3 backdrop-blur">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
            <p className="min-w-0 truncate font-extrabold">{product.name} · {formatINR(price)}</p>
            <Button onClick={addBox}>Add to cart</Button>
          </div>
        </div>
      )}
    </article>
  );
}

function ReviewForm({ slug }: { slug: string }) {
  const [body, setBody] = useState("");
  const [author, setAuthor] = useState("");
  const [rating, setRating] = useState(5);
  return (
    <form
      className="mt-4 grid gap-2"
      onSubmit={async (event) => {
        event.preventDefault();
        const response = await fetch("/api/reviews", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productSlug: slug, author, rating, body }),
        });
        if (response.ok) {
          toast.success("Thanks. A review shows after it is approved.");
          setBody("");
        } else toast.error("Could not save the review.");
      }}
    >
      <input className="field" placeholder="Name" value={author} onChange={(event) => setAuthor(event.target.value)} required />
      <label className="text-sm font-semibold">Rating
        <select className="field mt-1" value={rating} onChange={(event) => setRating(Number(event.target.value))}>
          {[5, 4, 3, 2, 1].map((value) => <option key={value} value={value}>{value}</option>)}
        </select>
      </label>
      <textarea className="field" placeholder="How was the box?" value={body} onChange={(event) => setBody(event.target.value)} required />
      <p className="text-xs text-foreground/60">Photo upload needs Cloudinary, or ALLOW_LOCAL_UPLOADS in development. Text reviews are saved for moderation.</p>
      <Button type="submit" variant="outline">Submit review</Button>
    </form>
  );
}
