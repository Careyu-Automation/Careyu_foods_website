import "server-only";
import { log } from "@/lib/logger";

export async function sendWhatsAppTemplate(to: string, template: string, bodyParams: string[]) {
  const token = process.env.WHATSAPP_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  if (!token || !phoneNumberId || !template || !to) {
    log("info", "whatsapp.skipped", { to, template });
    return { skipped: true as const };
  }
  const response = await fetch(`https://graph.facebook.com/v21.0/${phoneNumberId}/messages`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      to,
      type: "template",
      template: {
        name: template,
        language: { code: "en" },
        components: [
          {
            type: "body",
            parameters: bodyParams.map((text) => ({ type: "text", text })),
          },
        ],
      },
    }),
  });
  if (!response.ok) {
    log("error", "whatsapp.failed", { status: response.status });
    return { skipped: false as const, ok: false as const };
  }
  return { skipped: false as const, ok: true as const };
}

export async function notifyBusiness(kind: "order" | "enquiry", params: string[]) {
  const to = process.env.WHATSAPP_NOTIFY_TO;
  const template =
    kind === "order" ? process.env.WHATSAPP_ORDER_TEMPLATE : process.env.WHATSAPP_ENQUIRY_TEMPLATE;
  if (!to || !template) {
    log("info", "whatsapp.business_skipped", { kind, params });
    return { skipped: true as const };
  }
  return sendWhatsAppTemplate(to, template, params);
}
