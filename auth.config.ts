import type { NextAuthConfig } from "next-auth";
import type { AppRole } from "@/lib/rbac";

export const authSecret =
  process.env.AUTH_SECRET ||
  (process.env.NODE_ENV === "development" ? "dev-only-not-for-production" : undefined);

export const authConfig = {
  secret: authSecret,
  trustHost: true,
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  providers: [],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        const withRole = user as { role?: AppRole; tradeApproved?: boolean; id?: string };
        if (withRole.role) token.role = withRole.role;
        if (typeof withRole.tradeApproved === "boolean") token.tradeApproved = withRole.tradeApproved;
        if (withRole.id) token.sub = withRole.id;
      }
      return token;
    },
    session({ session, token }) {
      session.user.id = token.sub ?? "";
      session.user.role = (token.role as AppRole) ?? "CUSTOMER";
      session.user.tradeApproved = Boolean(token.tradeApproved);
      return session;
    },
  },
} satisfies NextAuthConfig;
