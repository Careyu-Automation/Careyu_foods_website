import "server-only";
import { siteConfig, shippingFlatFromEnv } from "@/lib/siteConfig";
import { hasDatabase, prisma } from "@/lib/db";
import { log } from "@/lib/logger";

export type ShopSettings = {
  shippingFlatPaise: number | null;
  freeDeliveryAbovePaise: number;
  lowStockThreshold: number;
  gstRateLabel: string;
  announcements: string[];
  source: "database" | "defaults";
};

function defaults(): ShopSettings {
  return {
    shippingFlatPaise: shippingFlatFromEnv(),
    freeDeliveryAbovePaise: siteConfig.freeDeliveryAbovePaise,
    lowStockThreshold: siteConfig.lowStockThreshold,
    gstRateLabel: siteConfig.gstRateLabel,
    announcements: [...siteConfig.offers.announcements],
    source: "defaults",
  };
}

export async function getSettings(): Promise<ShopSettings> {
  const base = defaults();
  if (!hasDatabase()) return base;
  try {
    const block = await prisma.contentBlock.findUnique({ where: { key: "settings" } });
    if (!block || !block.active || !block.body || typeof block.body !== "object" || Array.isArray(block.body)) {
      return base;
    }
    const body = block.body as Record<string, unknown>;
    const shipping =
      typeof body.shippingFlatPaise === "number" && Number.isInteger(body.shippingFlatPaise)
        ? body.shippingFlatPaise
        : base.shippingFlatPaise;
    const free =
      typeof body.freeDeliveryAbovePaise === "number" && body.freeDeliveryAbovePaise > 0
        ? body.freeDeliveryAbovePaise
        : base.freeDeliveryAbovePaise;
    const low =
      typeof body.lowStockThreshold === "number" ? body.lowStockThreshold : base.lowStockThreshold;
    const gst = typeof body.gstRateLabel === "string" && body.gstRateLabel ? body.gstRateLabel : base.gstRateLabel;
    const announcements = Array.isArray(body.announcements)
      ? body.announcements.filter((item): item is string => typeof item === "string" && item.length > 0)
      : base.announcements;
    return {
      shippingFlatPaise: shipping,
      freeDeliveryAbovePaise: free,
      lowStockThreshold: low,
      gstRateLabel: gst,
      announcements: announcements.length ? announcements : base.announcements,
      source: "database",
    };
  } catch (error) {
    log("warn", "settings.fallback", { message: error instanceof Error ? error.message : "error" });
    return base;
  }
}
