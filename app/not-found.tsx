import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-red">404</p>
      <h1 className="mt-3 text-5xl font-extrabold">That page is not on the shelf.</h1>
      <Link href="/shop" className="mt-6 inline-flex rounded-full bg-brand-red px-5 py-3 font-bold text-brand-cream">Shop Cornista</Link>
    </div>
  );
}
