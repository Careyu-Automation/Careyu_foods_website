import { z } from "zod";
import { plainText } from "@/lib/http";

const text = (min: number, max: number) =>
  z
    .string()
    .transform((value) => plainText(value, max))
    .pipe(z.string().min(min).max(max));

export const phoneSchema = z
  .string()
  .trim()
  .regex(/^[0-9+\-\s]{8,20}$/, "Enter a phone number with 8–20 digits.");

export const pincodeSchema = z.string().trim().regex(/^[1-9][0-9]{5}$/, "Enter a 6-digit pincode.");

export const gstinSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/, "GSTIN should be 15 characters.");

export const addressSchema = z.object({
  label: z.string().optional(),
  name: text(2, 80),
  phone: phoneSchema,
  line1: text(4, 160),
  line2: z.string().max(160).optional(),
  city: text(2, 80),
  state: text(2, 80),
  pincode: pincodeSchema,
  isDefault: z.boolean().optional(),
});

export const checkoutSchema = z.object({
  email: z.string().trim().email().max(160),
  phone: phoneSchema,
  address: addressSchema,
  gstInvoice: z.boolean(),
  gstin: z.string().optional(),
  couponCode: z.string().optional(),
  applyCoupon: z.boolean(),
  idempotencyKey: z.string().min(8).max(80),
  lines: z
    .array(
      z.object({
        sku: z.string().min(2).max(40),
        qty: z.number().int().min(1).max(99),
      }),
    )
    .min(1)
    .max(20),
  notes: z.string().optional(),
}).superRefine((value, ctx) => {
  if (value.gstInvoice) {
    const parsed = gstinSchema.safeParse(value.gstin ?? "");
    if (!parsed.success) {
      ctx.addIssue({ code: "custom", path: ["gstin"], message: "Enter a valid GSTIN for the invoice." });
    }
  }
});

export const leadSchema = z.object({
  type: z.enum(["PRICE_LIST", "STOCKIST", "BULK_ORDER", "GENERAL", "NEWSLETTER"]),
  name: text(2, 80),
  phone: phoneSchema.optional().or(z.literal("")),
  email: z.string().trim().email().max(160).optional().or(z.literal("")),
  businessType: z.enum(["SUPERMARKET", "KIRANA", "CAFE_BAKERY", "HORECA", "DISTRIBUTOR", "OTHER"]).optional(),
  city: z.string().optional(),
  interest: z.string().optional(),
  company: z.string().optional(),
  message: z.string().optional(),
  website: z.string().optional(),
});

export const stockistSchema = z.object({
  name: text(2, 80),
  phone: phoneSchema,
  email: z.string().trim().email().max(160).optional().or(z.literal("")),
  businessType: z.enum(["SUPERMARKET", "KIRANA", "CAFE_BAKERY", "HORECA", "DISTRIBUTOR", "OTHER"]),
  city: text(2, 80),
  interest: text(2, 400),
  company: z.string().optional(),
  website: z.string().optional(),
});

export const registerSchema = z.object({
  name: text(2, 80),
  email: z.string().trim().email().max(160),
  password: z.string().min(8).max(72),
  phone: phoneSchema.optional().or(z.literal("")),
});

export const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1).max(72),
});

export const otpRequestSchema = z.object({
  phone: phoneSchema,
});

export const otpLoginSchema = z.object({
  phone: phoneSchema,
  otp: z.string().regex(/^[0-9]{6}$/),
});

export const reviewSchema = z.object({
  productSlug: z.string().min(2).max(80),
  author: text(2, 80),
  rating: z.number().int().min(1).max(5),
  title: z.string().optional(),
  body: text(8, 2000),
});

export const bulkOrderSchema = z.object({
  company: text(2, 120),
  phone: phoneSchema,
  email: z.string().trim().email().max(160).optional().or(z.literal("")),
  city: text(2, 80),
  notes: z.string().optional(),
  lines: z
    .array(
      z.object({
        sku: z.string().min(2).max(40),
        qty: z.number().int().min(1).max(9999),
      }),
    )
    .min(1)
    .max(40),
});

export const newsletterSchema = z.object({
  email: z.string().trim().email().max(160),
  website: z.string().optional(),
});

export const contactSchema = z.object({
  name: text(2, 80),
  email: z.string().trim().email().max(160),
  phone: phoneSchema.optional().or(z.literal("")),
  message: text(8, 2000),
  website: z.string().optional(),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;
export type LeadInput = z.infer<typeof leadSchema>;
