import Link from "next/link";
import { contactHref, isPlaceholder, siteConfig } from "@/lib/siteConfig";

export function Footer() {
  const phone = contactHref("tel", siteConfig.phone);
  const mail = contactHref("mailto", siteConfig.email);
  return (
    <footer className="mt-20 border-t border-line bg-brand-ink text-brand-cream">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="type-label text-xs uppercase text-brand-yellow">Chennai · Madurai</p>
          <p className="mt-3 text-2xl font-extrabold">CAREYU FOODS</p>
          <p className="mt-3 text-sm leading-6 text-brand-cream/75">
            Importer of Cornista. Authorised Milky Mist distributor. Al Hafa super stockist.
          </p>
        </div>
        <div>
          <p className="font-bold">Shop</p>
          <ul className="mt-3 space-y-2 text-sm text-brand-cream/80">
            <li><Link href="/shop">Cornista boxes</Link></li>
            <li><Link href="/brands/milky-mist">Milky Mist</Link></li>
            <li><Link href="/brands/al-hafa">Al Hafa</Link></li>
            <li><Link href="/faq">FAQ</Link></li>
          </ul>
        </div>
        <div>
          <p className="font-bold">Trade</p>
          <ul className="mt-3 space-y-2 text-sm text-brand-cream/80">
            <li><Link href="/become-a-stockist">Become a stockist</Link></li>
            <li><Link href="/trade">B2B portal</Link></li>
            <li><Link href="/shipping">Shipping</Link></li>
            <li><Link href="/refunds">Refunds</Link></li>
          </ul>
        </div>
        <div>
          <p className="font-bold">Visit</p>
          <p className="mt-3 text-sm leading-6 text-brand-cream/80">
            {siteConfig.address.street}<br />
            {siteConfig.address.city}, {siteConfig.address.state} {siteConfig.address.pincode}
          </p>
          <p className="mt-3 text-sm">
            {phone ? <a href={phone}>{siteConfig.phone}</a> : siteConfig.phone}
            <br />
            {mail ? <a href={mail}>{siteConfig.email}</a> : siteConfig.email}
          </p>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-xs text-brand-cream/70 sm:flex-row sm:justify-between">
          <p>FSSAI {siteConfig.fssai} · GSTIN {siteConfig.gstin}</p>
          <p className="flex gap-4">
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
            <Link href="/contact">Contact</Link>
          </p>
        </div>
        <p className="overflow-hidden px-4 text-center text-[18vw] font-extrabold leading-none text-brand-cream/10">CAREYU</p>
      </div>
      {isPlaceholder(siteConfig.fssai) && (
        <p className="sr-only">Licence and tax numbers are placeholders until the business supplies them.</p>
      )}
    </footer>
  );
}
