import "server-only";
import { Prisma } from "@prisma/client";
import { getCatalogue } from "@/lib/services/catalogue";
import { getSettings } from "@/lib/services/settings";
import { quoteCart, type CouponRule } from "@/lib/pricing";
import { planReservation } from "@/lib/stock";
import { hasDatabase, prisma } from "@/lib/db";
import { siteConfig } from "@/lib/siteConfig";
import { makeOrderNumber, makeToken } from "@/lib/utils";
import { log } from "@/lib/logger";
import { verifyPaymentSignature } from "@/lib/signature";
import { orderConfirmationEmail, sendEmail } from "@/lib/email";
import { notifyBusiness } from "@/lib/whatsapp";
import type { CheckoutInput } from "@/lib/validators";

const couponRule: CouponRule = {
  code: siteConfig.offers.coupon.code,
  minBoxes: siteConfig.offers.coupon.minBoxes,
  percent: siteConfig.offers.coupon.percent,
};

export class OrderError extends Error {
  constructor(
    public code: string,
    message: string,
  ) {
    super(message);
  }
}

async function pricedLines(lines: { sku: string; qty: number }[]) {
  const catalogue = await getCatalogue();
  return lines.map((line) => {
    const product = catalogue.find((item) => item.variant.sku === line.sku);
    if (!product || product.enquiryOnly || product.variant.pricePaise == null) {
      throw new OrderError("NOT_FOR_SALE", `${line.sku} is not sold online.`);
    }
    return {
      sku: product.variant.sku,
      variantId: product.variant.id,
      name: `${product.brandName} ${product.name}`,
      qty: line.qty,
      unitPricePaise: product.variant.pricePaise,
    };
  });
}

function razorpayConfigured() {
  return Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
}

export async function createCheckout(input: CheckoutInput, userId?: string) {
  if (!hasDatabase()) throw new OrderError("NO_DATABASE", "Connect Postgres before taking orders.");

  if (input.idempotencyKey) {
    const existing = await prisma.order.findUnique({
      where: { idempotencyKey: input.idempotencyKey },
      include: { payments: true, items: true },
    });
    if (existing) {
      return {
        orderId: existing.id,
        orderNumber: existing.orderNumber,
        accessToken: existing.accessToken,
        amountPaise: existing.totalPaise,
        razorpayOrderId: existing.payments[0]?.razorpayOrderId ?? null,
        keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ?? process.env.RAZORPAY_KEY_ID ?? null,
        demo: existing.payments[0]?.method === "demo",
      };
    }
  }

  const lines = await pricedLines(input.lines);
  const settings = await getSettings();
  const code = (input.couponCode || couponRule.code).toUpperCase();
  const apply = input.applyCoupon && code === couponRule.code;
  const quote = quoteCart({
    lines,
    shippingFlatPaise: settings.shippingFlatPaise,
    freeDeliveryAbovePaise: settings.freeDeliveryAbovePaise,
    coupon: couponRule,
    applyCoupon: apply,
  });

  if (quote.shippingStatus === "UNCONFIGURED") {
    throw new OrderError(
      "SHIPPING_UNCONFIGURED",
      "Shipping charge is still [SHIPPING CHARGE]. Set it before checkout, or reach the free-delivery threshold.",
    );
  }

  const demo =
    !razorpayConfigured() && process.env.NODE_ENV === "development" && process.env.ALLOW_DEMO_CHECKOUT === "true";
  if (!razorpayConfigured() && !demo) {
    throw new OrderError("PAYMENTS_NOT_CONFIGURED", "Razorpay keys are not set.");
  }

  const order = await prisma.$transaction(async (tx) => {
    for (const line of lines) {
      const levels = await tx.inventoryLevel.findMany({
        where: { variant: { sku: line.sku } },
        include: { location: true },
        orderBy: { location: { code: "asc" } },
      });
      const plan = planReservation(
        levels.map((level) => ({
          locationId: level.locationId,
          qty: level.qty,
          reserved: level.reserved,
        })),
        line.qty,
      );
      if (!plan) throw new OrderError("OUT_OF_STOCK", `${line.name} is short on stock.`);
      for (const part of plan) {
        await tx.inventoryLevel.update({
          where: { variantId_locationId: { variantId: levels[0].variantId, locationId: part.locationId } },
          data: { reserved: { increment: part.qty } },
        });
      }
      (line as { plan?: typeof plan; dbVariantId?: string }).plan = plan;
      (line as { dbVariantId?: string }).dbVariantId = levels[0]?.variantId;
    }

    const created = await tx.order.create({
      data: {
        orderNumber: makeOrderNumber(),
        accessToken: makeToken(),
        userId,
        email: input.email,
        phone: input.phone,
        status: "PENDING",
        subtotalPaise: quote.subtotalPaise,
        discountPaise: quote.discountPaise,
        shippingPaise: quote.shippingPaise,
        totalPaise: quote.totalPaise,
        couponCode: quote.couponCode,
        gstInvoice: input.gstInvoice,
        gstin: input.gstInvoice ? input.gstin?.toUpperCase() : null,
        notes: input.notes ? input.notes.slice(0, 500) : null,
        idempotencyKey: input.idempotencyKey,
        addressSnapshot: input.address as Prisma.InputJsonValue,
        items: {
          create: lines.map((line) => ({
            variantId: (line as { dbVariantId?: string }).dbVariantId || line.variantId,
            name: line.name,
            sku: line.sku,
            qty: line.qty,
            unitPricePaise: line.unitPricePaise,
            lineTotalPaise: line.unitPricePaise * line.qty,
          })),
        },
      },
      include: { items: true },
    });

    for (const line of lines) {
      const plan = (line as { plan?: { locationId: string; qty: number }[] }).plan ?? [];
      const variantId = (line as { dbVariantId?: string }).dbVariantId;
      if (!variantId) continue;
      for (const part of plan) {
        await tx.stockReservation.create({
          data: {
            orderId: created.id,
            variantId,
            locationId: part.locationId,
            qty: part.qty,
            status: "HELD",
          },
        });
      }
    }

    if (quote.couponCode) {
      const discount = await tx.discount.findUnique({ where: { code: quote.couponCode } });
      if (discount) {
        if (discount.usageLimit) {
          const used = await tx.discountUsage.count({ where: { discountId: discount.id } });
          if (used >= discount.usageLimit) throw new OrderError("COUPON_EXHAUSTED", "This code has reached its limit.");
        }
        await tx.discountUsage.create({
          data: { discountId: discount.id, userId, orderId: created.id },
        });
      }
    }

    await tx.payment.create({
      data: {
        orderId: created.id,
        amountPaise: quote.totalPaise,
        status: demo ? "CAPTURED" : "CREATED",
        method: demo ? "demo" : null,
      },
    });

    if (demo) {
      await commitReservations(tx, created.id);
      await tx.order.update({ where: { id: created.id }, data: { status: "CONFIRMED" } });
    }

    return created;
  });

  let razorpayOrderId: string | null = null;
  if (!demo) {
    const Razorpay = (await import("razorpay")).default;
    const client = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID!,
      key_secret: process.env.RAZORPAY_KEY_SECRET!,
    });
    const rzp = await client.orders.create({
      amount: order.totalPaise,
      currency: "INR",
      receipt: order.orderNumber,
      notes: { orderId: order.id },
    });
    razorpayOrderId = rzp.id;
    await prisma.payment.updateMany({
      where: { orderId: order.id },
      data: { razorpayOrderId },
    });
  } else {
    await sendEmail({
      to: order.email,
      ...orderConfirmationEmail({
        orderNumber: order.orderNumber,
        totalPaise: order.totalPaise,
        lines: order.items.map((item) => ({ name: item.name, qty: item.qty })),
      }),
    });
    await notifyBusiness("order", [order.orderNumber, String(order.totalPaise / 100)]);
  }

  return {
    orderId: order.id,
    orderNumber: order.orderNumber,
    accessToken: order.accessToken,
    amountPaise: order.totalPaise,
    razorpayOrderId,
    keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ?? process.env.RAZORPAY_KEY_ID ?? null,
    demo,
  };
}

type Tx = Prisma.TransactionClient;

async function commitReservations(tx: Tx, orderId: string) {
  const holds = await tx.stockReservation.findMany({ where: { orderId, status: "HELD" } });
  for (const hold of holds) {
    await tx.inventoryLevel.update({
      where: { variantId_locationId: { variantId: hold.variantId, locationId: hold.locationId } },
      data: { qty: { decrement: hold.qty }, reserved: { decrement: hold.qty } },
    });
    await tx.stockReservation.update({ where: { id: hold.id }, data: { status: "COMMITTED" } });
  }
}

export async function releaseOrder(orderId: string) {
  await prisma.$transaction(async (tx) => {
    const holds = await tx.stockReservation.findMany({ where: { orderId, status: "HELD" } });
    for (const hold of holds) {
      await tx.inventoryLevel.update({
        where: { variantId_locationId: { variantId: hold.variantId, locationId: hold.locationId } },
        data: { reserved: { decrement: hold.qty } },
      });
      await tx.stockReservation.update({ where: { id: hold.id }, data: { status: "RELEASED" } });
    }
    await tx.order.updateMany({
      where: { id: orderId, status: "PENDING" },
      data: { status: "CANCELLED" },
    });
  });
}

export async function capturePayment(input: {
  razorpayOrderId: string;
  paymentId: string;
  signature?: string;
  method?: string;
  raw?: unknown;
}) {
  const payment = await prisma.payment.findUnique({
    where: { razorpayOrderId: input.razorpayOrderId },
    include: { order: { include: { items: true } } },
  });
  if (!payment) throw new OrderError("NOT_FOUND", "Payment was not found.");
  if (payment.status === "CAPTURED") return payment.order;

  if (input.signature) {
    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (!secret || !verifyPaymentSignature(input.razorpayOrderId, input.paymentId, input.signature, secret)) {
      throw new OrderError("BAD_SIGNATURE", "Payment signature did not match.");
    }
  }

  await prisma.$transaction(async (tx) => {
    await tx.payment.update({
      where: { id: payment.id },
      data: {
        status: "CAPTURED",
        paymentId: input.paymentId,
        signature: input.signature,
        method: input.method,
        raw: input.raw as Prisma.InputJsonValue,
      },
    });
    await commitReservations(tx, payment.orderId);
    await tx.order.update({ where: { id: payment.orderId }, data: { status: "CONFIRMED" } });
  });

  await sendEmail({
    to: payment.order.email,
    ...orderConfirmationEmail({
      orderNumber: payment.order.orderNumber,
      totalPaise: payment.order.totalPaise,
      lines: payment.order.items.map((item) => ({ name: item.name, qty: item.qty })),
    }),
  });
  await notifyBusiness("order", [payment.order.orderNumber, String(payment.order.totalPaise / 100)]);
  log("info", "payment.captured", { orderNumber: payment.order.orderNumber });
  return payment.order;
}

export async function markPaymentFailed(razorpayOrderId: string) {
  const payment = await prisma.payment.findUnique({ where: { razorpayOrderId } });
  if (!payment || payment.status === "CAPTURED") return;
  await prisma.payment.update({ where: { id: payment.id }, data: { status: "FAILED" } });
  await releaseOrder(payment.orderId);
}
