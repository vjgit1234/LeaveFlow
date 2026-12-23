import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestDatabase, type TestDatabase } from "./test-database";

describe("isolated SQLite test database (D12)", () => {
  let db: TestDatabase | undefined;

  beforeAll(async () => {
    db = await createTestDatabase();
  });

  afterAll(async () => {
    await db?.cleanup();
  });

  it("uses a temporary database, not the development database", () => {
    expect(db?.url).not.toContain("dev.db");
    expect(db?.url).toContain("leaveflow-test-");
  });

  it("connects through Prisma and runs a query", async () => {
    const rows = await db!.prisma.$queryRaw<{ ok: number }[]>`SELECT 1 AS ok`;
    expect(Number(rows[0].ok)).toBe(1);
  });
});
