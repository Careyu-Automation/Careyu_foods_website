"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartLine = {
  sku: string;
  slug: string;
  name: string;
  image: string;
  unitPricePaise: number;
  qty: number;
  savedForLater: boolean;
};

type CartState = {
  lines: CartLine[];
  open: boolean;
  couponDismissed: boolean;
  setOpen: (open: boolean) => void;
  add: (line: Omit<CartLine, "qty" | "savedForLater">, qty?: number) => void;
  setQty: (sku: string, qty: number, saved?: boolean) => void;
  saveForLater: (sku: string, saved: boolean) => void;
  remove: (sku: string, saved?: boolean) => void;
  dismissCoupon: () => void;
  clearActive: () => void;
};

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      open: false,
      couponDismissed: false,
      setOpen: (open) => set({ open }),
      add: (line, qty = 1) =>
        set((state) => {
          const existing = state.lines.find((item) => item.sku === line.sku && !item.savedForLater);
          const lines = existing
            ? state.lines.map((item) =>
                item.sku === line.sku && !item.savedForLater
                  ? { ...item, qty: Math.min(99, item.qty + qty) }
                  : item,
              )
            : [...state.lines, { ...line, qty, savedForLater: false }];
          return { lines, open: true, couponDismissed: false };
        }),
      setQty: (sku, qty, saved = false) =>
        set((state) => ({
          lines: state.lines
            .map((item) => (item.sku === sku && item.savedForLater === saved ? { ...item, qty } : item))
            .filter((item) => item.qty > 0),
        })),
      saveForLater: (sku, saved) =>
        set((state) => ({
          lines: state.lines.map((item) => (item.sku === sku ? { ...item, savedForLater: saved } : item)),
        })),
      remove: (sku, saved = false) =>
        set((state) => ({
          lines: state.lines.filter((item) => !(item.sku === sku && item.savedForLater === saved)),
        })),
      dismissCoupon: () => set({ couponDismissed: true }),
      clearActive: () => set((state) => ({ lines: state.lines.filter((item) => item.savedForLater) })),
    }),
    { name: "careyu-cart", partialize: (state) => ({ lines: state.lines, couponDismissed: state.couponDismissed }) },
  ),
);

export function activeLines(lines: CartLine[]) {
  return lines.filter((line) => !line.savedForLater);
}

export function savedLines(lines: CartLine[]) {
  return lines.filter((line) => line.savedForLater);
}
