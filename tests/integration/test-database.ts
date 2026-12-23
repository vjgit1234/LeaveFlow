import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { createPrismaClient } from "@/data/client";
import type { PrismaClient } from "@/generated/prisma/client";

export interface TestDatabase {
  prisma: PrismaClient;
  url: string;
  cleanup: () => Promise<void>;
}

/**
 * Creates a fresh SQLite database in a temporary directory, applies all
 * Prisma migrations to it, and returns a client connected to it.
 * Never touches the development database (D12).
 */
export async function createTestDatabase(): Promise<TestDatabase> {
  const dir = mkdtempSync(path.join(tmpdir(), "leaveflow-test-"));
  const removeDir = () => rmSync(dir, { recursive: true, force: true });

  try {
    const url = `file:${path.join(dir, "test.db")}`;

    execFileSync("npx", ["prisma", "migrate", "deploy"], {
      env: { ...process.env, DATABASE_URL: url },
      stdio: "pipe",
    });

    const prisma = createPrismaClient(url);

    return {
      prisma,
      url,
      cleanup: async () => {
        await prisma.$disconnect();
        removeDir();
      },
    };
  } catch (error) {
    // The caller never receives cleanup() if setup fails.
    removeDir();
    throw error;
  }
}
