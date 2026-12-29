import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import { submitRequest } from "@/application/leave-requests/submit-request";
import { findStandInUser } from "@/application/stand-in-users";
import { requestForm, submitAs, TODAY } from "./leave-request-helpers";
import { createTestDatabase, type TestDatabase } from "./test-database";

describe("submitting a leave request", () => {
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
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("AS-1.1: records the details once, as Pending", async () => {
    const result = await submitAs(db.prisma, "employee-1", {
      startDate: "2027-03-05",
      endDate: "2027-03-09",
      reason: "  Family visit\r\nout of town ",
    });

    const records = await db.prisma.leaveRequest.findMany();
    expect(records).toHaveLength(1);
    expect(records[0]).toMatchObject({
      employeeId: "employee-1",
      leaveType: "ANNUAL",
      startDate: "2027-03-05",
      endDate: "2027-03-09",
      dayPart: "FULL",
      halfDaysUsed: 6,
      reason: "Family visit\nout of town",
      status: "PENDING",
      version: 1,
    });
    expect(result).toEqual({
      ok: true,
      request: {
        id: records[0].id,
        version: 1,
        leaveType: "ANNUAL",
        startDate: "2027-03-05",
        endDate: "2027-03-09",
        dayPart: "FULL",
        halfDaysUsed: 6,
        status: "PENDING",
        reason: "Family visit\nout of town",
      },
    });
  });

  it("AS-1.3: records each request for the person who submitted it", async () => {
    expect((await submitAs(db.prisma, "employee-1")).ok).toBe(true);
    expect((await submitAs(db.prisma, "manager-1")).ok).toBe(true);
    const records = await db.prisma.leaveRequest.findMany({
      orderBy: { employeeId: "asc" },
    });
    expect(records.map((record) => record.employeeId)).toEqual([
      "employee-1",
      "manager-1",
    ]);
  });

  it("AS-1.8: records Sick leave that started 7 days ago", async () => {
    const result = await submitAs(db.prisma, "employee-1", {
      leaveType: "SICK",
      startDate: "2027-02-22",
      endDate: "2027-02-23",
    });
    expect(result.ok).toBe(true);
  });

  it.each(["", "  \r\n "])(
    "AS-1.9: records an empty reason %j as none",
    async (reason) => {
      expect((await submitAs(db.prisma, "employee-1", { reason })).ok).toBe(
        true,
      );
      const record = await db.prisma.leaveRequest.findFirstOrThrow();
      expect(record.reason).toBeNull();
    },
  );

  it("ignores a number of days sent by the browser (FR-014)", async () => {
    await submitAs(db.prisma, "employee-1", { halfDaysUsed: "1" });
    const record = await db.prisma.leaveRequest.findFirstOrThrow();
    expect(record.halfDaysUsed).toBe(2);
  });

  it.each([undefined, "employee-99"])(
    "refuses when the current user is %j (FR-001)",
    async (userId) => {
      const result = await submitRequest({
        prisma: db.prisma,
        user: findStandInUser(userId),
        form: requestForm("employee-1"),
        today: TODAY,
      });
      expect(result).toEqual({
        ok: false,
        problems: [{ kind: "NOT_SIGNED_IN" }],
      });
      expect(await db.prisma.leaveRequest.count()).toBe(0);
    },
  );

  it("refuses a form that was opened for someone else (R2)", async () => {
    const result = await submitRequest({
      prisma: db.prisma,
      user: findStandInUser("employee-2"),
      form: requestForm("employee-1"),
      today: TODAY,
    });
    expect(result).toEqual({
      ok: false,
      problems: [{ kind: "USER_SWITCHED" }],
    });
    expect(await db.prisma.leaveRequest.count()).toBe(0);
  });

  it("leaves nothing behind and reveals nothing when saving fails (FR-013)", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    // The row is written first, then the database reports an error.
    await db.prisma.$executeRawUnsafe(
      `CREATE TRIGGER fail_insert AFTER INSERT ON "LeaveRequest"
       BEGIN SELECT RAISE(FAIL, 'simulated failure'); END`,
    );
    try {
      const result = await submitAs(db.prisma, "employee-1", {
        reason: "Private words",
      });
      expect(result).toEqual({ ok: false, problems: [{ kind: "NOT_SAVED" }] });
    } finally {
      await db.prisma.$executeRawUnsafe("DROP TRIGGER fail_insert");
    }
    expect(await db.prisma.leaveRequest.count()).toBe(0);
    expect(log).toHaveBeenCalledOnce();
    expect(JSON.stringify(log.mock.calls)).not.toContain("Private words");
    expect(JSON.stringify(log.mock.calls)).not.toContain("2027-03-08");
  });
});
