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
            streetAddress: siteConfig.address.street,
            addressLocality: siteConfig.address.city,
            addressRegion: siteConfig.address.state,
            postalCode: siteConfig.address.pincode,
            addressCountry: "IN",
          },
          telephone: "+918925940387",
          email: siteConfig.email,
        }}
      />
      <RelishHome />
    </div>
  );
}
