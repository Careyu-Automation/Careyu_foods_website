"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Menu, Moon, Search, ShoppingBag, Sun, UserRound, X } from "lucide-react";
import { useSession } from "next-auth/react";
import { siteConfig } from "@/lib/siteConfig";
import { formatINR } from "@/lib/utils";
import { activeLines, useCart } from "@/components/store/cart-store";
import type { StoreProduct } from "@/lib/types";

export function AnnouncementBar({ messages }: { messages: string[] }) {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setIndex((value) => (value + 1) % messages.length), 3200);
    return () => clearInterval(timer);
  }, [messages.length]);
  return (
    <div className="bg-brand-red text-brand-cream">
      <p className="mx-auto max-w-6xl px-4 py-2 text-center text-xs font-semibold tracking-wide sm:text-sm">
        {messages[index]}
      </p>
    </div>
  );
}

export function Header({ products }: { products: StoreProduct[] }) {
  const { data } = useSession();
  const [dark, setDark] = useState(false);
  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);
  const lines = useCart((state) => state.lines);
  const setOpen = useCart((state) => state.setOpen);
  const count = activeLines(lines).reduce((sum, line) => sum + line.qty, 0);
  const [menu, setMenu] = useState<string | null>(null);
  const [mobile, setMobile] = useState(false);
  const [search, setSearch] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearch(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products.slice(0, 6);
    return products
      .filter((product) => `${product.name} ${product.brandName} ${product.flavour}`.toLowerCase().includes(q))
      .slice(0, 8);
  }, [products, query]);

  return (
    <header className="sticky top-0 z-50 px-3 pt-3">
      <div className="glass mx-auto flex max-w-6xl items-center justify-between rounded-full px-3 py-2 shadow-glass">
        <Link href="/" className="flex min-w-0 items-center pl-1" aria-label="Careyu Foods">
          <img src="/images/careyu-foods-logo.png" alt="Careyu Foods" className="h-9 w-auto sm:h-11" />
        </Link>
        <nav className="hidden items-center gap-1 lg:flex" onMouseLeave={() => setMenu(null)}>
          {[
            ["Shop", "/shop"],
            ["Brands", "/brands"],
            ["Trade", "/become-a-stockist"],
            ["About", "/about"],
          ].map(([label, href]) => (
            <Link
              key={label}
              href={href}
              onMouseEnter={() => setMenu(label)}
              className="rounded-full px-4 py-2 text-sm font-medium hover:bg-foreground/5"
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-1">
          <button aria-label="Search" className="grid h-11 w-11 place-items-center rounded-full hover:bg-foreground/5" onClick={() => setSearch(true)}>
            <Search className="h-5 w-5" />
          </button>
          <button
            aria-label="Toggle colour theme"
            className="hidden h-11 w-11 place-items-center rounded-full hover:bg-foreground/5 sm:grid"
            onClick={() => {
              const next = !document.documentElement.classList.contains("dark");
              document.documentElement.classList.toggle("dark", next);
              localStorage.setItem("theme", next ? "dark" : "light");
              setDark(next);
            }}
          >
            {dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
          <Link href={data?.user ? "/account" : "/login"} aria-label="Account" className="hidden h-11 w-11 place-items-center rounded-full hover:bg-foreground/5 sm:grid">
            <UserRound className="h-5 w-5" />
          </Link>
          <button id="cart-trigger" aria-label={`Open cart, ${count} items`} className="relative grid h-11 w-11 place-items-center rounded-full hover:bg-foreground/5" onClick={() => setOpen(true)}>
            <ShoppingBag className="h-5 w-5" />
            {count > 0 && (
              <span key={count} className="absolute right-1 top-1 grid h-5 min-w-5 animate-badge-pop place-items-center rounded-full bg-brand-yellow px-1 text-[10px] font-bold text-brand-ink">
                {count}
              </span>
            )}
          </button>
          <button className="grid h-11 w-11 place-items-center rounded-full lg:hidden" aria-label="Open menu" onClick={() => setMobile(true)}>
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>
      {menu && menu !== "About" && (
        <div className="mx-auto mt-2 hidden max-w-6xl rounded-card border border-line bg-card p-5 shadow-card lg:grid lg:grid-cols-3" onMouseEnter={() => setMenu(menu)} onMouseLeave={() => setMenu(null)}>
          {menu === "Shop" &&
            products
              .filter((product) => product.brandSlug === "cornista")
              .map((product) => (
                <Link key={product.slug} href={`/product/${product.slug}`} className="rounded-2xl p-3 hover:bg-muted">
                  <p className="font-bold">{product.name}</p>
                  <p className="text-sm text-foreground/60">{product.variant.pouchGrams} g · {formatINR(product.variant.pricePaise ?? 0)}</p>
                </Link>
              ))}
          {menu === "Brands" && (
            <>
              <Link href="/brands/cornista" className="rounded-2xl bg-brand-yellow/40 p-4 font-bold">Cornista</Link>
              <Link href="/brands/milky-mist" className="rounded-2xl bg-brand-mist p-4 font-bold text-brand-ink">Milky Mist</Link>
              <Link href="/brands/al-hafa" className="rounded-2xl bg-brand-lilac p-4 font-bold text-brand-ink">Al Hafa</Link>
            </>
          )}
          {menu === "Trade" && (
            <>
              <Link href="/become-a-stockist" className="rounded-2xl p-4 hover:bg-muted font-bold">Become a stockist</Link>
              <Link href="/trade" className="rounded-2xl p-4 hover:bg-muted font-bold">Trade login</Link>
              <Link href="/trade/price-lists" className="rounded-2xl p-4 hover:bg-muted font-bold">Price lists</Link>
            </>
          )}
        </div>
      )}
      {mobile && (
        <div className="fixed inset-0 z-[80] bg-background p-6 lg:hidden">
          <button className="ml-auto grid h-11 w-11 place-items-center" aria-label="Close menu" onClick={() => setMobile(false)}>
            <X />
          </button>
          <div className="mt-8 grid gap-4 text-2xl font-medium">
            <Link href="/shop" onClick={() => setMobile(false)}>Shop</Link>
            <Link href="/brands" onClick={() => setMobile(false)}>Brands</Link>
            <Link href="/become-a-stockist" onClick={() => setMobile(false)}>Trade</Link>
            <Link href="/about" onClick={() => setMobile(false)}>About</Link>
            <Link href="/contact" onClick={() => setMobile(false)}>Contact</Link>
            <Link href={data?.user ? "/account" : "/login"} onClick={() => setMobile(false)}>Account</Link>
            <button
              className="text-left"
              onClick={() => {
                const next = !document.documentElement.classList.contains("dark");
                document.documentElement.classList.toggle("dark", next);
                localStorage.setItem("theme", next ? "dark" : "light");
                setDark(next);
              }}
            >
              {dark ? "Light mode" : "Dark mode"}
            </button>
          </div>
        </div>
      )}
      {search && (
        <div className="fixed inset-0 z-[80] bg-brand-ink/40 p-4" onClick={() => setSearch(false)}>
          <div className="mx-auto mt-16 max-w-xl rounded-card bg-card p-4 shadow-lift" onClick={(event) => event.stopPropagation()}>
            <label className="sr-only" htmlFor="site-search">Search the catalogue</label>
            <input id="site-search" autoFocus className="field" placeholder="Search flavours, brands, SKUs" value={query} onChange={(event) => setQuery(event.target.value)} />
            <ul className="mt-3 divide-y divide-line">
              {results.map((product) => (
                <li key={product.slug}>
                  <Link href={product.enquiryOnly ? `/brands/${product.brandSlug}` : `/product/${product.slug}`} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 py-3" onClick={() => setSearch(false)}>
                    <span className="type-product min-w-0">{product.brandName} {product.name}</span>
                    <span className="text-sm">{product.enquiryOnly ? "Ask for price" : formatINR(product.variant.pricePaise ?? 0)}</span>
                  </Link>
                </li>
              ))}
              {results.length === 0 && <li className="py-6 text-sm text-foreground/60">Nothing matches that search.</li>}
            </ul>
          </div>
        </div>
      )}
      <span className="sr-only">{siteConfig.name}</span>
    </header>
  );
}
