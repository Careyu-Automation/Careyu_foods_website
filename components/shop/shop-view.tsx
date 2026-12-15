"use client";

import { useEffect, useMemo, useState } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { ProductCard } from "@/components/store/product-card";
import { Skeleton } from "@/components/ui/skeleton";
import type { StoreProduct } from "@/lib/types";

type Page = { items: StoreProduct[]; nextOffset: number | null; total: number };

export function ShopView({ initial }: { initial: Page }) {
  const [taste, setTaste] = useState("");
  const [size, setSize] = useState("");
  const [sort, setSort] = useState("featured");
  const [maxPrice, setMaxPrice] = useState("");

  const query = useInfiniteQuery({
    queryKey: ["shop", taste, size, sort, maxPrice],
    initialPageParam: 0,
    queryFn: async ({ pageParam }) => {
      const params = new URLSearchParams({
        offset: String(pageParam),
        limit: "8",
        sort,
        purchasable: "1",
      });
      if (taste) params.set("taste", taste);
      if (size) params.set("size", size);
      if (maxPrice) params.set("maxPrice", maxPrice);
      const response = await fetch(`/api/products?${params}`);
      if (!response.ok) throw new Error("Could not load products");
      return (await response.json()) as Page;
    },
    getNextPageParam: (last) => last.nextOffset,
    initialData: taste || size || sort !== "featured" || maxPrice ? undefined : { pages: [initial], pageParams: [0] },
  });

  const items = useMemo(() => query.data?.pages.flatMap((page) => page.items) ?? [], [query.data]);

  useEffect(() => {
    const node = document.getElementById("shop-more");
    if (!node) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries[0]?.isIntersecting && query.hasNextPage && !query.isFetchingNextPage) query.fetchNextPage();
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [query]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">Cornista</h1>
      <p className="mt-2 text-foreground/70">Display boxes of 12. MRP inclusive of taxes.</p>
      <div className="sticky top-20 z-30 mt-6 grid grid-cols-2 gap-2 rounded-3xl bg-background/80 p-2 backdrop-blur lg:grid-cols-4">
        <select className="field min-w-0" aria-label="Taste" value={taste} onChange={(event) => setTaste(event.target.value)}>
          <option value="">All tastes</option>
          <option value="sweet">Sweet</option>
          <option value="spicy">Spicy</option>
          <option value="tangy">Tangy</option>
        </select>
        <select className="field min-w-0" aria-label="Pouch size" value={size} onChange={(event) => setSize(event.target.value)}>
          <option value="">All sizes</option>
          <option value="17">17 g</option>
          <option value="11">11 g</option>
        </select>
        <select className="field min-w-0" aria-label="Price" value={maxPrice} onChange={(event) => setMaxPrice(event.target.value)}>
          <option value="">Any price</option>
          <option value="150000">Under ₹1,500</option>
          <option value="300000">Under ₹3,000</option>
        </select>
        <select className="field min-w-0" aria-label="Sort" value={sort} onChange={(event) => setSort(event.target.value)}>
          <option value="featured">Featured</option>
          <option value="price-asc">Price, low to high</option>
          <option value="price-desc">Price, high to low</option>
          <option value="name">Name</option>
        </select>
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {query.isLoading && Array.from({ length: 6 }).map((_, index) => <Skeleton key={index} className="h-80" />)}
        {items.map((product) => <ProductCard key={product.slug} product={product} />)}
      </div>
      <div id="shop-more" className="h-8" />
      {items.length === 0 && !query.isLoading && <p>No boxes match those filters.</p>}
    </div>
  );
}
