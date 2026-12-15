import { describe, expect, it } from "vitest";
import { availableQty, commitHold, planReservation, releaseHold } from "@/lib/stock";

const chennai = { locationId: "chennai", qty: 5, reserved: 2 };
const madurai = { locationId: "madurai", qty: 4, reserved: 0 };

describe("stock", () => {
  it("counts only unreserved units", () => {
    expect(availableQty(chennai)).toBe(3);
  });

  it("splits a hold across locations", () => {
    expect(planReservation([chennai, madurai], 5)).toEqual([
      { locationId: "chennai", qty: 3 },
      { locationId: "madurai", qty: 2 },
    ]);
  });

  it("returns null when the hold does not fit", () => {
    expect(planReservation([chennai], 4)).toBeNull();
  });

  it("commits and releases a hold", () => {
    const committed = commitHold({ ...chennai, reserved: 3 }, 2);
    expect(committed).toEqual({ locationId: "chennai", qty: 3, reserved: 1 });
    expect(releaseHold(chennai, 2)).toEqual({ locationId: "chennai", qty: 5, reserved: 0 });
  });
});
