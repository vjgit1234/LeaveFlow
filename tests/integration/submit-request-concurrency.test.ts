import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { addDays } from "@/domain/leave/calendar-date";
import { submitAs } from "./leave-request-helpers";
import { createTestDatabase, type TestDatabase } from "./test-database";

describe("simultaneous submissions", () => {
  let db: TestDatabase;

  beforeAll(async () => {
    db = await createTestDatabase();
  });
  afterAll(async () => {
    await db?.cleanup();
  });
  beforeEach(async () => {
    await db.prisma.leaveRequest.deleteMany();
  });

  it("records identical requests once (FR-012)", async () => {
    const results = await Promise.all(
      Array.from({ length: 5 }, () => submitAs(db.prisma, "employee-1")),
    );
    expect(results.filter((result) => result.ok)).toHaveLength(1);
    expect(await db.prisma.leaveRequest.count()).toBe(1);
  });

  it("never exceeds the balance together (FR-008)", async () => {
    // Eight separate weeks of 5 days each, with 15 days available.
    const results = await Promise.all(
      Array.from({ length: 8 }, (_, week) => {
        const startDate = addDays("2027-03-08", week * 7);
        return submitAs(db.prisma, "employee-1", {
          startDate,
          endDate: addDays(startDate, 4),
        });
      }),
    );
    expect(results.filter((result) => result.ok)).toHaveLength(3);
    const { _sum } = await db.prisma.leaveRequest.aggregate({
      _sum: { halfDaysUsed: true },
    });
    expect(_sum.halfDaysUsed).toBe(30);
  });
});
