import "server-only";
import { log } from "@/lib/logger";
import { formatINR } from "@/lib/utils";
import { isPlaceholder, siteConfig } from "@/lib/siteConfig";

type Mail = { to: string; subject: string; html: string };

export async function sendEmail(mail: Mail) {
  const from = process.env.EMAIL_FROM;
  const key = process.env.RESEND_API_KEY;
  if (!key || !from || isPlaceholder(mail.to)) {
    log("info", "email.skipped", { to: mail.to, subject: mail.subject });
    return { skipped: true as const };
  }
  const { Resend } = await import("resend");
  const resend = new Resend(key);
  const result = await resend.emails.send({
    from,
    to: mail.to,
    subject: mail.subject,
    html: mail.html,
  });
  if (result.error) {
    log("error", "email.failed", { message: result.error.message });
    return { skipped: false as const, ok: false as const };
  }
  return { skipped: false as const, ok: true as const };
}

function shell(title: string, body: string) {
  return `<div style="font-family:Arial,sans-serif;background:#FFF9EE;color:#151210;padding:24px">
    <div style="max-width:560px;margin:0 auto;background:#fff;border-radius:24px;padding:28px">
      <p style="letter-spacing:.14em;font-size:12px;font-weight:700">CAREYU FOODS</p>
      <h1 style="font-size:28px;line-height:1.1">${title}</h1>
      ${body}
      <p style="color:#5c534c;font-size:13px">CAREYU FOODS · Chennai · ${siteConfig.email}</p>
    </div>
  </div>`;
}

export function orderConfirmationEmail(input: {
  orderNumber: string;
  totalPaise: number;
  lines: { name: string; qty: number }[];
}) {
  const items = input.lines.map((line) => `<li>${line.qty} × ${line.name}</li>`).join("");
  return {
    subject: `Order ${input.orderNumber} confirmed`,
    html: shell(
      "Your Cornista order is confirmed",
      `<p>Order <strong>${input.orderNumber}</strong></p><ul>${items}</ul><p>Total ${formatINR(input.totalPaise)}, MRP inclusive of taxes.</p>`,
    ),
  };
}

export function shippedEmail(orderNumber: string, tracking: string) {
  return {
    subject: `Order ${orderNumber} has shipped`,
    html: shell(
      "On the way",
      `<p>Order <strong>${orderNumber}</strong> has shipped.</p><p>Tracking: ${tracking || "[TRACKING]"}</p>`,
    ),
  };
}

export function enquiryReceivedEmail(name: string) {
  return {
    subject: "We received your CAREYU FOODS enquiry",
    html: shell(
      "Enquiry received",
      `<p>Hello ${name}, we have your note and will reply on the contact you shared.</p>`,
    ),
  };
}

export function otpEmail(code: string) {
  return {
    subject: "Your CAREYU FOODS code",
    html: shell("Sign-in code", `<p>Your code is <strong>${code}</strong>. It expires in 5 minutes.</p>`),
  };
}
