import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { hasDatabase, prisma } from "@/lib/db";
import { can } from "@/lib/rbac";
import { siteConfig } from "@/lib/siteConfig";
import { getSettings } from "@/lib/services/settings";

export const dynamic = "force-dynamic";
export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  const session = await auth();
  if (!can(session?.user?.role, "settings.manage")) return <p>Only the owner can change settings.</p>;
  const settings = await getSettings();
  return (
    <div>
      <h1 className="text-4xl font-extrabold">Settings</h1>
      <p className="mt-2 text-sm text-foreground/70">Placeholders stay until you replace them. Free delivery above ₹5,000 is the live offer.</p>
      <form action={saveSettings} className="mt-6 grid max-w-lg gap-3">
        <label className="text-sm font-semibold">Shipping flat charge (paise, blank keeps {siteConfig.shippingChargeLabel})
          <input className="field mt-1" name="shippingFlatPaise" defaultValue={settings.shippingFlatPaise ?? ""} />
        </label>
        <label className="text-sm font-semibold">Free delivery above (paise)
          <input className="field mt-1" name="freeDeliveryAbovePaise" defaultValue={settings.freeDeliveryAbovePaise} />
        </label>
        <label className="text-sm font-semibold">Low stock alert
          <input className="field mt-1" name="lowStockThreshold" defaultValue={settings.lowStockThreshold} />
        </label>
        <label className="text-sm font-semibold">GST rate label
          <input className="field mt-1" name="gstRateLabel" defaultValue={settings.gstRateLabel} />
        </label>
        <button className="h-11 rounded-full bg-brand-ink font-bold text-brand-cream" type="submit">Save</button>
      </form>
      <p className="mt-6 text-sm">FSSAI {siteConfig.fssai} · GSTIN {siteConfig.gstin} · {siteConfig.phone} · {siteConfig.email}</p>
    </div>
  );
}

async function saveSettings(formData: FormData) {
  "use server";
  const session = await auth();
  if (!can(session?.user?.role, "settings.manage") || !hasDatabase()) return;
  const shippingRaw = String(formData.get("shippingFlatPaise") || "");
  const shippingFlatPaise = shippingRaw === "" ? null : Number(shippingRaw);
  const body = {
    shippingFlatPaise,
    freeDeliveryAbovePaise: Number(formData.get("freeDeliveryAbovePaise")),
    lowStockThreshold: Number(formData.get("lowStockThreshold")),
    gstRateLabel: String(formData.get("gstRateLabel") || siteConfig.gstRateLabel),
  };
  const existing = await prisma.contentBlock.findUnique({ where: { key: "settings" } });
  const merged = {
    ...(typeof existing?.body === "object" && existing.body && !Array.isArray(existing.body) ? existing.body : {}),
    ...body,
  };
  await prisma.contentBlock.upsert({
    where: { key: "settings" },
    update: { body: merged },
    create: { key: "settings", title: "Settings", body: merged },
  });
  await prisma.auditLog.create({ data: { actorId: session?.user?.id, action: "settings.update", entity: "ContentBlock", entityId: "settings" } });
  revalidatePath("/admin/settings");
}
