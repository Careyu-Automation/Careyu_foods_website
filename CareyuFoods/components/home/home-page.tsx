"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { KernelField, useReducedMotion } from "@/components/motion/chrome";
import { ProductCard } from "@/components/store/product-card";
import { Button } from "@/components/ui/button";
import { useCart } from "@/components/store/cart-store";
import { siteConfig } from "@/lib/siteConfig";
import { formatINR } from "@/lib/utils";
import type { StoreProduct } from "@/lib/types";
import { toast } from "sonner";

const words = ["Freeze-dried", "sweet corn", "from Thailand."];

export function HomePage({
  products,
  freeDeliveryAbovePaise,
}: {
  products: StoreProduct[];
  freeDeliveryAbovePaise: number;
}) {
  const reduced = useReducedMotion();
  const add = useCart((state) => state.add);
  const [picked, setPicked] = useState<string[]>([]);
  const stackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reduced) return;
    let kill = () => {};
    (async () => {
      const gsap = (await import("gsap")).default;
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      gsap.registerPlugin(ScrollTrigger);
      const panels = gsap.utils.toArray<HTMLElement>("[data-brand-panel]");
      const tween = gsap.to(panels, {
        scrollTrigger: { trigger: stackRef.current, start: "top top", end: "bottom bottom", scrub: true },
        yPercent: (index) => (index === 0 ? 0 : 0),
      });
      kill = () => tween.scrollTrigger?.kill();
    })();
    return () => kill();
  }, [reduced]);

  function toggle(sku: string) {
    setPicked((current) => {
      if (current.includes(sku)) return current.filter((item) => item !== sku);
      if (current.length === 2) return [current[1], sku];
      return [...current, sku];
    });
  }

  return (
    <div>
      <section className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 pb-16 pt-12 lg:grid-cols-[1.1fr_0.9fr]">
        <KernelField />
        <div className="relative">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-brand-red">Chennai · imported</p>
          <h1 className="mt-3 text-5xl font-extrabold leading-[0.95] tracking-tight sm:text-7xl">
            {words.map((word, index) => (
              <motion.span
                key={word}
                className={index === 1 ? "highlighter" : "mr-3 inline-block"}
                initial={reduced ? false : { y: 18 }}
                animate={{ y: 0 }}
                transition={{ delay: index * 0.08, duration: 0.45 }}
              >
                {word}{" "}
              </motion.span>
            ))}
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-foreground/75">
            Cornista display boxes of 12 pouches. MRP {formatINR(siteConfig.boxMrpPaise)} inclusive of taxes.
            Made by {siteConfig.maker}. Imported by CAREYU FOODS.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg"><Link href="/shop">Shop Cornista</Link></Button>
            <Button asChild size="lg" variant="outline"><Link href="/become-a-stockist">Become a stockist</Link></Button>
          </div>
        </div>
        <div className="relative grid grid-cols-2 gap-4 [perspective:900px]">
          {products.slice(0, 4).map((product, index) => (
            <motion.div
              key={product.slug}
              className="animate-floaty rounded-card bg-card p-3 shadow-card"
              style={{ animationDelay: `${index * 0.4}s` }}
              whileHover={reduced ? undefined : { rotateX: -6, rotateY: 8, scale: 1.03 }}
            >
              <img src={product.images[0]?.src} alt={product.images[0]?.alt ?? product.name} className="aspect-[3/4] w-full object-cover" />
              <p className="mt-2 font-bold">{product.name}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <div className="overflow-hidden border-y border-line bg-brand-yellow text-brand-ink">
        <div className="flex w-max animate-marquee gap-10 py-3 text-sm font-extrabold uppercase tracking-[0.18em]">
          {Array.from({ length: 2 }).map((_, loop) => (
            <div key={loop} className="flex gap-10">
              {["Freeze-dried", "Single serve", "Halal on White Chocolate", "Box of 12", "Chennai", "Madurai cold storage"].map((item) => (
                <span key={`${loop}-${item}`}>{item}</span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-4xl font-extrabold">Shop by flavour</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product, index) => (
            <Link key={product.slug} href={`/product/${product.slug}`} className="rounded-card bg-muted p-5">
              <p className="text-sm font-bold text-brand-red">0{index + 1}</p>
              <p className="mt-6 text-2xl font-extrabold">{product.name}</p>
              <p className="mt-2 text-sm">{product.variant.pouchGrams} g pouch</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-8">
        <h2 className="text-4xl font-extrabold">The range</h2>
        <p className="mt-2 max-w-xl text-sm text-foreground/70">Bestseller badges turn on from the admin once a flavour earns them. Halal is shown only where the brief states it.</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => <ProductCard key={product.slug} product={product} />)}
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-4 px-4 py-12 md:grid-cols-3">
        {[
          ["Freeze-dried", "Sweet corn, finished in Thailand and packed as a single-serve pouch."],
          ["Halal", "White Chocolate is Halal. Confirm the on-pack mark before using the claim on the other flavours."],
          ["Single serve", "Twelve pouches in every display box. MRP ₹105 a pouch."],
        ].map(([title, body]) => (
          <div key={title} className="rounded-card border border-line bg-card p-6 shadow-card">
            <h3 className="text-2xl font-extrabold">{title}</h3>
            <p className="mt-3 text-sm leading-6 text-foreground/75">{body}</p>
          </div>
        ))}
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <div className="rounded-card bg-brand-ink p-6 text-brand-cream sm:p-10">
          <h2 className="text-4xl font-extrabold">Pick 2 boxes, <span className="text-brand-yellow">save 5%</span></h2>
          <p className="mt-2 text-sm text-brand-cream/70">BUY2GET5 applies on its own once two boxes are in the cart.</p>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => {
              const on = picked.includes(product.variant.sku);
              return (
                <button key={product.variant.sku} onClick={() => toggle(product.variant.sku)} className={`rounded-3xl p-4 text-left ${on ? "bg-brand-yellow text-brand-ink" : "bg-white/10"}`}>
                  <p className="font-bold">{product.name}</p>
                  <p className="text-sm">{formatINR(product.variant.pricePaise ?? 0)}</p>
                </button>
              );
            })}
          </div>
          <Button
            className="mt-6"
            variant="yellow"
            disabled={picked.length < 2}
            onClick={() => {
              for (const sku of picked) {
                const product = products.find((item) => item.variant.sku === sku);
                if (!product?.variant.pricePaise) continue;
                add({
                  sku,
                  slug: product.slug,
                  name: `${product.brandName} ${product.name}`,
                  image: product.images[0]?.src ?? "",
                  unitPricePaise: product.variant.pricePaise,
                });
              }
              toast.success("Two boxes added. 5% applies at checkout.");
            }}
          >
            Add these two
          </Button>
        </div>
      </section>

      <div ref={stackRef}>
        {[
          ["Cornista", "Retail boxes you can buy here.", "/shop", "#F9C21E", "#151210"],
          ["Milky Mist", "Authorised distributor. Ask for the price list.", "/brands/milky-mist", "#DCEBF7", "#151210"],
          ["Al Hafa", "Super stockist for frozen snacks. Ask for the price list.", "/brands/al-hafa", "#ECDFF5", "#151210"],
        ].map(([name, copy, href, bg, fg]) => (
          <section key={name} data-brand-panel className="sticky top-0 flex min-h-[80vh] items-end" style={{ background: bg, color: fg }}>
            <div className="mx-auto w-full max-w-6xl px-4 py-16">
              <p className="text-xs font-bold uppercase tracking-[0.2em]">Brand</p>
              <h2 className="mt-2 text-6xl font-extrabold">{name}</h2>
              <p className="mt-3 max-w-lg text-lg">{copy}</p>
              <Link href={href} className="mt-6 inline-flex rounded-full bg-brand-ink px-5 py-3 text-sm font-bold text-brand-cream">Open</Link>
            </div>
          </section>
        ))}
      </div>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-4xl font-extrabold">Reviews</h2>
        <p className="mt-2 text-sm text-foreground/70">Approved reviews from the database appear on each product. Nothing here is a made-up customer.</p>
        <div className="mt-6 rounded-card border border-dashed border-line p-8 text-sm">No approved reviews yet.</div>
      </section>

      <section className="mx-auto max-w-6xl px-4">
        <h2 className="text-4xl font-extrabold">Your photos</h2>
        <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
          {products.map((product) => (
            <div key={product.slug} className="rounded-card bg-muted p-4">
              <img src={product.images[0]?.src} alt="" className="aspect-square w-full object-cover" />
              <p className="mt-2 text-xs font-semibold">Tag {siteConfig.instagram}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-4 px-4 py-16 md:grid-cols-4">
        {["Supermarkets", "Kirana", "Cafés & bakeries", "HoReCa"].map((name) => (
          <div key={name} className="rounded-card bg-card p-5 shadow-card">
            <p className="text-xl font-extrabold">{name}</p>
            <p className="mt-2 text-sm text-foreground/70">Supplied from Chennai and the Madurai cold store.</p>
          </div>
        ))}
      </section>

      <CountStrip threshold={freeDeliveryAbovePaise} />

      <section className="mx-auto max-w-6xl px-4 pb-8">
        <div className="rounded-card bg-brand-red p-8 text-brand-cream">
          <h2 className="text-4xl font-extrabold">Stock the box.</h2>
          <p className="mt-2 max-w-lg">Tell us your shop, city, and the brands you want. We save the lead and alert the desk.</p>
          <Button asChild variant="yellow" className="mt-6"><Link href="/become-a-stockist">Request a price list</Link></Button>
        </div>
      </section>
      <Newsletter />
    </div>
  );
}

function CountStrip({ threshold }: { threshold: number }) {
  return (
    <section className="mx-auto grid max-w-6xl grid-cols-3 gap-4 px-4 py-8 text-center">
      <Count label="Flavours" to={4} />
      <Count label="Pouches in a box" to={12} />
      <div>
        <p className="text-4xl font-extrabold">{formatINR(threshold)}</p>
        <p className="text-sm">Free delivery from</p>
      </div>
    </section>
  );
}

function Count({ label, to }: { label: string; to: number }) {
  const [value, setValue] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced) {
      setValue(to);
      return;
    }
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      const start = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / 700);
        setValue(Math.round(to * t));
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
      observer.disconnect();
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [reduced, to]);
  return (
    <div ref={ref}>
      <p className="text-4xl font-extrabold">{value}</p>
      <p className="text-sm">{label}</p>
    </div>
  );
}

function Newsletter() {
  const [email, setEmail] = useState("");
  return (
    <form
      className="mx-auto flex max-w-6xl flex-col gap-3 px-4 pb-8 sm:flex-row"
      onSubmit={async (event) => {
        event.preventDefault();
        const response = await fetch("/api/newsletter", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        });
        if (response.ok) toast.success("Saved. We'll write when the list is ready.");
        else toast.error("Could not save that email yet.");
        setEmail("");
      }}
    >
      <label className="sr-only" htmlFor="news">Email</label>
      <input id="news" className="field" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Email for Cornista news" />
      <Button type="submit">Join</Button>
    </form>
  );
}
