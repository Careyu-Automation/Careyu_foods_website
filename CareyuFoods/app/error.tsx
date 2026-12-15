"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="text-4xl font-extrabold">Something broke on this page.</h1>
      <button className="mt-6 rounded-full bg-brand-ink px-5 py-3 font-bold text-brand-cream" onClick={reset}>Try again</button>
    </div>
  );
}
