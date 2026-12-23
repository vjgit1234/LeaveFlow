import type { PrismaClient } from "@/generated/prisma/client";
import { createPrismaClient } from "./client";

// Application-wide client for DATABASE_URL. Tests use createPrismaClient()
// with their own isolated database instead (see tests/integration/).

// Reuse one client across hot reloads in development.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function getDatabaseUrl(): string {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is not set. Copy .env.example to .env.");
  }
  return url;
}

/**
 * Returns the application's client, creating it on first use. Importing this
 * module must not need DATABASE_URL, because `next build` imports it.
 */
export function getPrisma(): PrismaClient {
  globalForPrisma.prisma ??= createPrismaClient(getDatabaseUrl());
  return globalForPrisma.prisma;
}
