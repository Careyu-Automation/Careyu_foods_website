import { siteConfig } from "@/lib/siteConfig";

const pages = {
  shipping: {
    title: "Shipping",
    body: [
      `Free delivery on Cornista orders of ₹5,000 or more, before the coupon.`,
      `Below that, the charge is ${siteConfig.shippingChargeLabel}. It is not collected until the number is set.`,
      `Delivery area: ${siteConfig.deliveryArea}. Dispatch: ${siteConfig.dispatchDays}.`,
    ],
  },
  refunds: {
    title: "Refunds",
    body: [
      "The refund policy text is not published yet. Write to the contact on this site and the team will confirm what applies to your order.",
      `Contact ${siteConfig.email} or ${siteConfig.phone}.`,
    ],
  },
  terms: {
    title: "Terms",
    body: [
      "These terms are a draft for the shop you are looking at. Counsel still has to replace the legal clauses.",
      "Cornista boxes are sold at the MRP shown, inclusive of taxes. Milky Mist and Al Hafa are enquiry only.",
      "Placing an order means you have given a deliverable address and a working phone or email.",
    ],
  },
  privacy: {
    title: "Privacy",
    body: [
      "This shop stores the account, address, order, and enquiry details you submit, plus a payment reference from Razorpay. It does not store card numbers.",
      "Emails go through Resend when that key is set. WhatsApp alerts use the Cloud API when a template is set.",
      "A full privacy notice, including retention and grievance contact, is still [TO BE ADDED BY COUNSEL].",
    ],
  },
} as const;

export function StaticCopy({ kind }: { kind: keyof typeof pages }) {
  const page = pages[kind];
  return (
    <article className="mx-auto max-w-3xl px-4 py-12">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-red">Draft</p>
      <h1 className="mt-2 text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">{page.title}</h1>
      {page.body.map((paragraph) => (
        <p key={paragraph} className="mt-4 leading-8">{paragraph}</p>
      ))}
    </article>
  );
}
