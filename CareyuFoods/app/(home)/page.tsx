import { RelishHome } from "@/components/home/relish-home";
import { JsonLd } from "@/components/seo/json-ld";
import { siteConfig } from "@/lib/siteConfig";

export default function HomePage() {
  return (
    <div className="relish" id="main">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "GroceryStore",
          name: siteConfig.name,
          slogan: "Relish on us.",
          url: siteConfig.url,
          address: {
            "@type": "PostalAddress",
            addressLocality: "Chennai",
            addressRegion: "Tamil Nadu",
            addressCountry: "IN",
          },
        }}
      />
      <RelishHome />
    </div>
  );
}
