import Link from "next/link";
import { notFound } from "next/navigation";
import { alHafaCategories, brands, dairyCategories } from "@/lib/catalog";
import { getCatalogue } from "@/lib/services/catalogue";
import { ProductCard } from "@/components/store/product-card";
import { StockistForm } from "@/components/trade/stockist-form";

export function generateStaticParams() {
  return brands.map((brand) => ({ slug: brand.slug }));
}

export default async function BrandPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const brand = brands.find((item) => item.slug === slug);
  if (!brand) notFound();
  const products = (await getCatalogue()).filter((product) => product.brandSlug === slug && !product.enquiryOnly);
  const categories = slug === "milky-mist" ? dairyCategories : slug === "al-hafa" ? alHafaCategories : [];
  return (
    <div>
      <section className="px-4 py-16" style={{ background: brand.accent }}>
        <div className="mx-auto max-w-6xl text-brand-ink">
          <p className="text-xs font-bold uppercase tracking-[0.2em]">CAREYU FOODS</p>
          <h1 className="mt-2 text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">{brand.name}</h1>
          <p className="mt-4 max-w-2xl text-lg">{brand.description}</p>
        </div>
      </section>
      <div className="mx-auto max-w-6xl px-4 py-12">
        {products.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => <ProductCard key={product.slug} product={product} />)}
          </div>
        )}
        {categories.length > 0 && (
          <>
            <h2 className="text-3xl font-extrabold">Range</h2>
            <p className="mt-2 text-sm text-foreground/70">No online price. Ask for the price list.</p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {categories.map((category) => (
                <article id={category.slug} key={category.slug} className="scroll-mt-24 rounded-card border border-line bg-card p-5">
                  <h3 className="type-product text-xl">{category.name}</h3>
                  <p className="mt-2 text-sm">{category.blurb}</p>
                  <p className="mt-4 text-sm font-bold">Ask for price list</p>
                </article>
              ))}
            </div>
            <div className="mt-10 max-w-xl">
              <h2 className="mb-4 text-2xl font-extrabold">Request the price list</h2>
              <StockistForm interestDefault={`${brand.name} price list`} type="PRICE_LIST" />
            </div>
          </>
        )}
        {slug === "cornista" && <p className="mt-6"><Link className="underline" href="/shop">Open the shop</Link></p>}
      </div>
    </div>
  );
}
