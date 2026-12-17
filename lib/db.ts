import "server-only";
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function isProductionBuild() {
  return process.env.NEXT_PHASE === "phase-production-build" || process.env.npm_lifecycle_event === "build";
}

export function hasDatabase() {
  // Static generation opens one pool per page. On a small Postgres that exhausts
  // connections, and an unmigrated database only produces fallback errors.
  if (isProductionBuild()) return false;
  return Boolean(process.env.DATABASE_URL);
}

function withConnectionLimit(url: string) {
  if (/[?&]connection_limit=/.test(url)) return url;
  const separator = url.includes("?") ? "&" : "?";
  return `${url}${separator}connection_limit=5`;
}

function createClient() {
  const url = process.env.DATABASE_URL;
  return new PrismaClient({
    datasources: url ? { db: { url: withConnectionLimit(url) } } : undefined,
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });
}

export const prisma = globalForPrisma.prisma ?? createClient();
globalForPrisma.prisma = prisma;
