import type { AppRole } from "@/lib/rbac";
import "next-auth";
import "next-auth/jwt";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: AppRole;
      tradeApproved: boolean;
    } & import("next-auth").DefaultSession["user"];
  }

  interface User {
    role?: AppRole;
    tradeApproved?: boolean;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    role?: AppRole;
    tradeApproved?: boolean;
  }
}
