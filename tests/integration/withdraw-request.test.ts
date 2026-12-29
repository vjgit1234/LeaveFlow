import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { recordAs, submitAs, withdrawAs } from "./leave-request-helpers";
import { createTestDatabase, type TestDatabase } from "./test-database";

describe("withdrawing a leave request", () => {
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

  const records = () => db.prisma.leaveRequest.findMany();

  it("AS-4.3: keeps the record and gives the days back", async () => {
    const allDays = { endDate: "2027-03-26", reason: "Fictional" };
    const request = await recordAs(db.prisma, "employee-1", allDays);
    const later = { startDate: "2027-04-05", endDate: "2027-04-05" };
    expect((await submitAs(db.prisma, "employee-1", later)).ok).toBe(false);

    expect(await withdrawAs(db.prisma, "employee-1", request.id)).toEqual({
      ok: true,
      request: { ...request, status: "WITHDRAWN", version: 2 },
    });
    expect(await records()).toEqual([
      expect.objectContaining({ id: request.id, status: "WITHDRAWN" }),
    ]);
    // All 15 days, on the same dates.
    expect((await submitAs(db.prisma, "employee-1", allDays)).ok).toBe(true);
  });

  it("AS-4.6: allows it after the start date", async () => {
    const request = await recordAs(db.prisma, "employee-1", {
      leaveType: "SICK",
      startDate: "2027-02-22",
      endDate: "2027-02-22",
    });
    expect((await withdrawAs(db.prisma, "employee-1", request.id)).ok).toBe(
      true,
    );
  });

  it("AS-4.7: refuses a second time", async () => {
    const request = await recordAs(db.prisma, "employee-1");
    await withdrawAs(db.prisma, "employee-1", request.id);
    const before = await records();
    expect(await withdrawAs(db.prisma, "employee-1", request.id)).toEqual({
      ok: false,
      problems: [{ kind: "NO_LONGER_PENDING" }],
    });
    expect(await records()).toEqual(before);
  });

  it.each([
    ["AS-4.5: another employee", "employee-2", "employee-2", "NOT_FOUND"],
    ["AS-5.3: the manager", "manager-1", "manager-1", "NOT_FOUND"],
    ["a switched user", "employee-1", "employee-2", "USER_SWITCHED"],
    ["no user", "employee-99", "employee-1", "NOT_SIGNED_IN"],
  ])("refuses %s", async (_name, userId, formUserId, kind) => {
    const request = await recordAs(db.prisma, "employee-1");
    const before = await records();
    expect(await withdrawAs(db.prisma, userId, request.id, formUserId)).toEqual(
      { ok: false, problems: [{ kind }] },
    );
    expect(await records()).toEqual(before);
  });
});
