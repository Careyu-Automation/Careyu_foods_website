export type StockLevel = {
  locationId: string;
  qty: number;
  reserved: number;
};

export type ReservationLine = {
  locationId: string;
  qty: number;
};

export function availableQty(level: { qty: number; reserved: number }) {
  return Math.max(0, level.qty - level.reserved);
}

/** Greedy hold across locations in the order given. Null when stock is short. */
export function planReservation(levels: StockLevel[], need: number): ReservationLine[] | null {
  if (!Number.isInteger(need) || need < 1) return null;
  let left = need;
  const plan: ReservationLine[] = [];
  for (const level of levels) {
    const can = availableQty(level);
    const take = Math.min(can, left);
    if (take > 0) {
      plan.push({ locationId: level.locationId, qty: take });
      left -= take;
    }
    if (left === 0) return plan;
  }
  return null;
}

export function applyHold(level: StockLevel, qty: number): StockLevel {
  if (qty < 1 || availableQty(level) < qty) {
    throw new Error("HOLD_EXCEEDS_STOCK");
  }
  return { ...level, reserved: level.reserved + qty };
}

export function commitHold(level: StockLevel, qty: number): StockLevel {
  if (qty < 1 || level.reserved < qty || level.qty < qty) {
    throw new Error("COMMIT_EXCEEDS_HOLD");
  }
  return { ...level, qty: level.qty - qty, reserved: level.reserved - qty };
}

export function releaseHold(level: StockLevel, qty: number): StockLevel {
  if (qty < 1 || level.reserved < qty) {
    throw new Error("RELEASE_EXCEEDS_HOLD");
  }
  return { ...level, reserved: level.reserved - qty };
}
