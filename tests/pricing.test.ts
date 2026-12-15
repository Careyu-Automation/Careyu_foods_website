import { describe, expect, it } from "vitest";
import { percentOff, quoteCart } from "@/lib/pricing";

const box = { sku: "COR-WHC-12", name: "White Chocolate", unitPricePaise: 126_000 };
const coupon = { code: "BUY2GET5", minBoxes: 2, percent: 5 };

describe("quoteCart", () => {
  it("charges shipping under ₹5,000 and skips the coupon on one box", () => {
    const quote = quoteCart({
      lines: [{ ...box, qty: 1 }],
      shippingFlatPaise: 8_000,
      freeDeliveryAbovePaise: 500_000,
      coupon,
      applyCoupon: true,
    });
    expect(quote.discountPaise).toBe(0);
    expect(quote.shippingStatus).toBe("CHARGED");
    expect(quote.shippingPaise).toBe(8_000);
    expect(quote.totalPaise).toBe(126_000 + 8_000);
  });

  it("takes 5% off two boxes", () => {
    const quote = quoteCart({
      lines: [{ ...box, qty: 2 }],
      shippingFlatPaise: 8_000,
      freeDeliveryAbovePaise: 500_000,
      coupon,
      applyCoupon: true,
    });
    expect(quote.subtotalPaise).toBe(252_000);
    expect(quote.discountPaise).toBe(percentOff(252_000, 5));
    expect(quote.couponCode).toBe("BUY2GET5");
    expect(quote.shippingStatus).toBe("CHARGED");
  });

  it("frees delivery when the pre-coupon subtotal reaches ₹5,000", () => {
    const quote = quoteCart({
      lines: [{ ...box, qty: 4 }],
      shippingFlatPaise: 8_000,
      freeDeliveryAbovePaise: 500_000,
      coupon,
      applyCoupon: true,
    });
    expect(quote.subtotalPaise).toBe(504_000);
    expect(quote.shippingStatus).toBe("FREE");
    expect(quote.shippingPaise).toBe(0);
    expect(quote.discountPaise).toBe(25_200);
    expect(quote.totalPaise).toBe(504_000 - 25_200);
  });

  it("refuses to invent a shipping charge", () => {
    const quote = quoteCart({
      lines: [{ ...box, qty: 1 }],
      shippingFlatPaise: null,
      freeDeliveryAbovePaise: 500_000,
      coupon,
      applyCoupon: false,
    });
    expect(quote.shippingStatus).toBe("UNCONFIGURED");
    expect(quote.shippingPaise).toBe(0);
  });

  it("rejects a bad quantity", () => {
    expect(() =>
      quoteCart({
        lines: [{ ...box, qty: 0 }],
        shippingFlatPaise: 0,
        freeDeliveryAbovePaise: 500_000,
        coupon: null,
        applyCoupon: false,
      }),
    ).toThrow("BAD_QTY");
  });
});
