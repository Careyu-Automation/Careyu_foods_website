import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import type { Provider } from "next-auth/providers";
import bcrypt from "bcryptjs";
import { authConfig } from "@/auth.config";
import type { AppRole } from "@/lib/rbac";
import { consumeOtp } from "@/lib/otp";

async function database() {
  const { hasDatabase, prisma } = await import("@/lib/db");
  if (!hasDatabase()) return null;
  return prisma;
}

async function toSessionUser(user: {
  id: string;
  email: string | null;
  name: string | null;
  role: { name: AppRole };
  tradeApproved: boolean;
}) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role.name,
    tradeApproved: user.tradeApproved,
  };
}

const providers: Provider[] = [
  Credentials({
    credentials: {
      email: { label: "Email", type: "email" },
      password: { label: "Password", type: "password" },
      phone: { label: "Phone", type: "text" },
      otp: { label: "Code", type: "text" },
    },
    authorize: async (credentials) => {
      const prisma = await database();
      if (!prisma || !credentials) return null;

      const phone = String(credentials.phone ?? "");
      const otp = String(credentials.otp ?? "");
      if (phone && otp) {
        const valid = await consumeOtp(phone, otp);
        if (!valid) return null;
        let user = await prisma.user.findUnique({ where: { phone }, include: { role: true } });
        if (!user) {
          const role = await prisma.role.findUnique({ where: { name: "CUSTOMER" } });
          if (!role) return null;
          user = await prisma.user.create({
            data: { phone, name: phone, roleId: role.id },
            include: { role: true },
          });
        }
        if (user.deletedAt) return null;
        return toSessionUser(user);
      }

      const email = String(credentials.email ?? "").toLowerCase();
      const password = String(credentials.password ?? "");
      if (!email || !password) return null;
      const user = await prisma.user.findUnique({ where: { email }, include: { role: true } });
      if (!user?.passwordHash || user.deletedAt) return null;
      const match = await bcrypt.compare(password, user.passwordHash);
      if (!match) return null;
      return toSessionUser(user);
    },
  }),
];

if (process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET) {
  providers.push(
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
    }),
  );
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers,
  callbacks: {
    ...authConfig.callbacks,
    async signIn({ account, profile }) {
      if (account?.provider !== "google") return true;
      const email = profile?.email;
      if (!email) return false;
      const prisma = await database();
      if (!prisma) return false;
      const role = await prisma.role.findUnique({ where: { name: "CUSTOMER" } });
      if (!role) return false;
      const name = typeof profile.name === "string" ? profile.name : null;
      const image = typeof profile.image === "string" ? profile.image : null;
      await prisma.user.upsert({
        where: { email },
        update: { name, image },
        create: {
          email,
          name,
          image,
          emailVerified: new Date(),
          roleId: role.id,
        },
      });
      return true;
    },
    async jwt({ token, user, account }) {
      if (user) {
        token.role = user.role;
        token.tradeApproved = user.tradeApproved;
        if (user.id) token.sub = user.id;
      }
      if (account?.provider === "google" && token.email) {
        const prisma = await database();
        const dbUser = prisma
          ? await prisma.user.findUnique({ where: { email: token.email }, include: { role: true } })
          : null;
        if (dbUser) {
          token.sub = dbUser.id;
          token.role = dbUser.role.name;
          token.tradeApproved = dbUser.tradeApproved;
        }
      }
      return token;
    },
  },
});
