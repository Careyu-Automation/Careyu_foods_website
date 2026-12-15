import { isPlaceholder, siteConfig } from "@/lib/siteConfig";

export type SocialId = "instagram" | "linkedin" | "youtube" | "x";

function socialHref(value: string) {
  if (isPlaceholder(value)) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    return url.toString();
  } catch {
    return null;
  }
}

export const socialProfiles: { id: SocialId; name: string; href: string | null }[] = [
  { id: "instagram", name: "Instagram", href: socialHref(siteConfig.instagram) },
  { id: "linkedin", name: "LinkedIn", href: socialHref(siteConfig.linkedin) },
  { id: "youtube", name: "YouTube", href: socialHref(siteConfig.youtube) },
  { id: "x", name: "X", href: socialHref(siteConfig.x) },
];
