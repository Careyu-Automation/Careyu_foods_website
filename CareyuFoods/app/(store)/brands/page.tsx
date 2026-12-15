import Link from "next/link";
import { alHafaCategories, brands, dairyCategories } from "@/lib/catalog";

export const metadata = { title: "Brands" };

export default function BrandsPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">Brands</h1>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {brands.map((brand) => (
          <Link key={brand.slug} href={`/brands/${brand.slug}`} className="rounded-card p-6" style={{ background: brand.accent }}>
            <p className="text-3xl font-extrabold text-brand-ink">{brand.name}</p>
            <p className="mt-2 text-sm text-brand-ink/80">{brand.tagline}</p>
          </Link>
        ))}
      </div>
      <p className="sr-only">{dairyCategories.length} {alHafaCategories.length}</p>
    </div>
  );
}
