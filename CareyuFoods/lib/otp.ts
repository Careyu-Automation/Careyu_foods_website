import "server-only";
import { createHash, randomInt } from "crypto";
import { hasDatabase, prisma } from "@/lib/db";
import { log } from "@/lib/logger";
import { sendWhatsAppTemplate } from "@/lib/whatsapp";

function hashCode(phone: string, code: string) {
  const pepper = process.env.AUTH_SECRET || "dev-only-not-for-production";
  return createHash("sha256").update(`${pepper}:${phone}:${code}`).digest("hex");
}

export async function requestOtp(phone: string) {
  if (!hasDatabase()) {
    return { ok: false as const, code: "NO_DATABASE" };
  }
  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000);
  await prisma.otpCode.deleteMany({ where: { phone, expiresAt: { lt: new Date() } } });
  await prisma.otpCode.create({
    data: { phone, codeHash: hashCode(phone, code), expiresAt },
  });
  const template = process.env.WHATSAPP_OTP_TEMPLATE;
  if (template) {
    await sendWhatsAppTemplate(phone.replace(/\D/g, ""), template, [code]);
  } else {
    log("info", "otp.no_template", { phone });
  }
  const devCode = process.env.NODE_ENV === "development" ? code : undefined;
  return { ok: true as const, devCode };
}

export async function consumeOtp(phone: string, code: string) {
  if (!hasDatabase()) return false;
  const row = await prisma.otpCode.findFirst({
    where: { phone, consumed: false, expiresAt: { gt: new Date() } },
    orderBy: { createdAt: "desc" },
  });
  if (!row) return false;
  const matches = row.codeHash === hashCode(phone, code);
  if (!matches) return false;
  await prisma.otpCode.update({ where: { id: row.id }, data: { consumed: true } });
  return true;
}
