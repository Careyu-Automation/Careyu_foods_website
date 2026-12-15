import { hasDatabase, prisma } from "@/lib/db";
import { siteConfig } from "@/lib/siteConfig";

export async function GET(req: Request) {
  const pin = new URL(req.url).searchParams.get("pin") ?? "";
  if (!/^[1-9][0-9]{5}$/.test(pin)) {
    return Response.json({ serviceable: null, message: "Enter a 6-digit pincode." });
  }
  if (hasDatabase()) {
    try {
      const zones = await prisma.shippingZone.findMany({ where: { active: true } });
      const withPrefixes = zones.filter((zone) => zone.pincodePrefixes.trim().length > 0);
      if (withPrefixes.length) {
        const hit = withPrefixes.some((zone) =>
          zone.pincodePrefixes.split(",").some((prefix) => pin.startsWith(prefix.trim())),
        );
        return Response.json({
          serviceable: hit,
          message: hit ? "This pincode is inside a configured zone." : "This pincode is outside the configured zones.",
        });
      }
    } catch {
      /* fall through */
    }
  }
  return Response.json({
    serviceable: null,
    message: `We deliver across ${siteConfig.deliveryArea}. Share this pincode at checkout and we will confirm it.`,
  });
}
