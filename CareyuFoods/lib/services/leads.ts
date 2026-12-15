import "server-only";
import { plainText } from "@/lib/http";
import { hasDatabase, prisma } from "@/lib/db";
import { enquiryReceivedEmail, sendEmail } from "@/lib/email";
import { notifyBusiness } from "@/lib/whatsapp";
import { isPlaceholder } from "@/lib/siteConfig";
import type { LeadInput } from "@/lib/validators";

export async function createLead(input: LeadInput) {
  if (input.website) return { ok: true as const, id: "ignored" };
  if (!hasDatabase()) return { ok: false as const, code: "NO_DATABASE" };

  const lead = await prisma.lead.create({
    data: {
      type: input.type,
      name: plainText(input.name, 80),
      phone: input.phone ? plainText(input.phone, 20) : "",
      email: input.email || null,
      businessType: input.businessType,
      city: input.city ? plainText(input.city, 80) : null,
      interest: input.interest ? plainText(input.interest, 400) : null,
      company: input.company ? plainText(input.company, 120) : null,
      message: input.message ? plainText(input.message, 2000) : null,
    },
  });

  if (lead.email) {
    await sendEmail({ to: lead.email, ...enquiryReceivedEmail(lead.name) });
  }
  const notify = process.env.NOTIFY_EMAIL;
  if (notify && !isPlaceholder(notify)) {
    await sendEmail({
      to: notify,
      subject: `New ${lead.type} lead`,
      html: `<p>${lead.name} · ${lead.phone} · ${lead.city ?? ""}</p><p>${lead.interest ?? lead.message ?? ""}</p>`,
    });
  }
  await notifyBusiness("enquiry", [lead.type, lead.name, lead.city ?? ""]);
  return { ok: true as const, id: lead.id };
}
