import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatINR(paise: number) {
  const rupees = paise / 100;
  const whole = Number.isInteger(rupees);
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(rupees);
}

export function formatDate(iso: string | Date) {
  const date = typeof iso === "string" ? new Date(iso) : iso;
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function gramsLabel(fatTimes10: number | null | undefined) {
  if (fatTimes10 == null) return "—";
  return `${(fatTimes10 / 10).toFixed(1).replace(/\.0$/, "")} g`;
}

export function makeOrderNumber() {
  const d = new Date();
  const stamp = [
    String(d.getFullYear()).slice(2),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("");
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `CY${stamp}-${rand}`;
}

export function makeToken() {
  return crypto.randomUUID().replace(/-/g, "");
}

export function paginate(page = 1, pageSize = 20) {
  const p = Number.isFinite(page) ? Math.max(1, Math.floor(page)) : 1;
  const take = Math.min(50, Math.max(1, Math.floor(pageSize) || 20));
  return { page: p, take, skip: (p - 1) * take };
}
