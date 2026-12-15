import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductView } from "@/components/product/product-view";
import { JsonLd } from "@/components/seo/json-ld";
import { getCatalogue, getProduct, getReviews } from "@/lib/services/catalogue";
import { siteConfig } from "@/lib/siteConfig";

type Params = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const products = await getCatalogue();
  return products.filter((product) => !product.enquiryOnly).map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return { title: "Product" };
  return { title: `${product.brandName} ${product.name}`, description: product.description };
}

export default async function ProductPage({ params }: Params) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product || product.enquiryOnly) notFound();
  const [all, reviews] = await Promise.all([getCatalogue(), getReviews(slug)]);
  const siblings = all.filter((item) => item.brandSlug === product.brandSlug && !item.enquiryOnly);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `${product.brandName} ${product.name}`,
    sku: product.variant.sku,
    gtin13: product.variant.ean,
    brand: { "@type": "Brand", name: product.brandName },
    description: product.description,
    image: product.images.map((image) => image.src),
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      price: ((product.variant.pricePaise ?? 0) / 100).toFixed(2),
      availability: "https://schema.org/InStock",
      url: `${siteConfig.url}/product/${product.slug}`,
    },
  };
  return (
    <>
      <JsonLd data={jsonLd} />
      <ProductView product={product} siblings={siblings} reviews={reviews} />
    </>
  );
}
