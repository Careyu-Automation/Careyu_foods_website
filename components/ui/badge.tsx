import { cn } from "@/lib/utils";

export function Badge({
  children,
  tone = "yellow",
}: {
  children: React.ReactNode;
  tone?: "yellow" | "red" | "ink" | "mist" | "lilac";
}) {
  const tones = {
    yellow: "bg-brand-yellow text-brand-ink",
    red: "bg-brand-red text-brand-cream",
    ink: "bg-brand-ink text-brand-cream",
    mist: "bg-brand-mist text-brand-ink",
    lilac: "bg-brand-lilac text-brand-ink",
  };
  return (
    <span className={cn("type-label inline-flex items-center rounded-full px-2.5 py-1 text-[11px] uppercase", tones[tone])}>
      {children}
    </span>
  );
}
