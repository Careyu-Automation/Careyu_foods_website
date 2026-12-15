/**
 * Cart maths. All money is integer paise.
 *
 * BUY2GET5: 5% off when the cart holds at least 2 Cornista boxes.
 * Free delivery: merchandise subtotal BEFORE the coupon is at least ₹5,000.
 * Shipping below that uses the configured flat rate. A missing rate is
 * UNCONFIGURED — checkout must not invent a charge.
 */

export type QuoteLine = {
  sku: string;
  name: string;
  qty: number;
  unitPricePaise: number;
};

export type CouponRule = {
  code: string;
  minBoxes: number;
  percent: number;
};

export type QuoteInput = {
  lines: QuoteLine[];
  shippingFlatPaise: number | null;
  freeDeliveryAbovePaise: number;
  coupon: CouponRule | null;
  applyCoupon: boolean;
};

export type ShippingStatus = "FREE" | "CHARGED" | "UNCONFIGURED";

export type Quote = {
  boxCount: number;
  subtotalPaise: number;
  discountPaise: number;
  shippingPaise: number;
  shippingStatus: ShippingStatus;
  totalPaise: number;
  couponCode: string | null;
  freeDeliveryRemainingPaise: number;
};

export function percentOff(amountPaise: number, percent: number) {
  if (amountPaise <= 0 || percent <= 0) return 0;
  return Math.round((amountPaise * percent) / 100);
}

export function quoteCart(input: QuoteInput): Quote {
  if (!Number.isInteger(input.freeDeliveryAbovePaise) || input.freeDeliveryAbovePaise < 0) {
    throw new Error("BAD_THRESHOLD");
  }

  let subtotalPaise = 0;
  let boxCount = 0;

  for (const line of input.lines) {
    if (!Number.isInteger(line.qty) || line.qty < 1 || line.qty > 99) {
      throw new Error("BAD_QTY");
    }
    if (!Number.isInteger(line.unitPricePaise) || line.unitPricePaise < 0) {
      throw new Error("BAD_PRICE");
    }
    subtotalPaise += line.unitPricePaise * line.qty;
    boxCount += line.qty;
  }

  const coupon =
    input.applyCoupon && input.coupon && boxCount >= input.coupon.minBoxes
      ? input.coupon
      : null;
  const discountPaise = coupon ? percentOff(subtotalPaise, coupon.percent) : 0;
  const merchandise = Math.max(0, subtotalPaise - discountPaise);

  let shippingStatus: ShippingStatus;
  let shippingPaise = 0;
  if (subtotalPaise >= input.freeDeliveryAbovePaise && subtotalPaise > 0) {
    shippingStatus = "FREE";
  } else if (input.shippingFlatPaise == null) {
    shippingStatus = "UNCONFIGURED";
  } else {
    if (!Number.isInteger(input.shippingFlatPaise) || input.shippingFlatPaise < 0) {
      throw new Error("BAD_SHIPPING");
    }
    shippingStatus = "CHARGED";
    shippingPaise = input.shippingFlatPaise;
  }

  return {
    boxCount,
    subtotalPaise,
    discountPaise,
    shippingPaise,
    shippingStatus,
    totalPaise: merchandise + shippingPaise,
    couponCode: coupon?.code ?? null,
    freeDeliveryRemainingPaise: Math.max(0, input.freeDeliveryAbovePaise - subtotalPaise),
  };
}
