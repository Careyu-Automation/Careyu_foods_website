export type AppRole = "CUSTOMER" | "STOCKIST" | "STAFF" | "SALES" | "OWNER";

const rank: Record<AppRole, number> = {
  CUSTOMER: 0,
  STOCKIST: 1,
  SALES: 2,
  STAFF: 3,
  OWNER: 4,
};

export function isStaffRole(role: string | null | undefined): role is AppRole {
  return role === "OWNER" || role === "STAFF" || role === "SALES";
}

export function can(role: string | null | undefined, action: AdminAction) {
  if (!role || !(role in rank)) return false;
  const rules: Record<AdminAction, AppRole[]> = {
    "dashboard.view": ["OWNER", "STAFF", "SALES"],
    "orders.manage": ["OWNER", "STAFF"],
    "orders.view": ["OWNER", "STAFF", "SALES"],
    "products.manage": ["OWNER", "STAFF"],
    "inventory.manage": ["OWNER", "STAFF"],
    "customers.view": ["OWNER", "STAFF", "SALES"],
    "discounts.manage": ["OWNER", "STAFF"],
    "leads.manage": ["OWNER", "STAFF", "SALES"],
    "reviews.moderate": ["OWNER", "STAFF"],
    "content.manage": ["OWNER", "STAFF"],
    "settings.manage": ["OWNER"],
    "audit.view": ["OWNER"],
    "trade.preview": ["OWNER", "STAFF", "SALES"],
    "export.csv": ["OWNER", "STAFF", "SALES"],
    "import.csv": ["OWNER", "STAFF"],
  };
  return rules[action].includes(role as AppRole);
}

export type AdminAction =
  | "dashboard.view"
  | "orders.manage"
  | "orders.view"
  | "products.manage"
  | "inventory.manage"
  | "customers.view"
  | "discounts.manage"
  | "leads.manage"
  | "reviews.moderate"
  | "content.manage"
  | "settings.manage"
  | "audit.view"
  | "trade.preview"
  | "export.csv"
  | "import.csv";

export function canAccessTrade(role: string | null | undefined, tradeApproved: boolean) {
  if (role === "STOCKIST") return tradeApproved;
  return can(role, "trade.preview");
}
