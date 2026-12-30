import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import { getOwnRequest } from "@/application/leave-requests/change-request";
import { findStandInUser } from "@/application/stand-in-users";
import {
  changeAs,
  recordAs,
  submitAs,
  withdrawAs,
} from "./leave-request-helpers";
import { createTestDatabase, type TestDatabase } from "./test-database";

describe("changing a leave request", () => {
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

  const records = () =>
    db.prisma.leaveRequest.findMany({ orderBy: { startDate: "asc" } });

  /** Expects a refusal for one reason, with every record left as it was. */
  async function expectRefused(
    attempt: () => ReturnType<typeof changeAs>,
    problem: object,
  ) {
    const before = await records();
    expect(await attempt()).toEqual({
      ok: false,
      problems: [expect.objectContaining(problem)],
    });
    expect(await records()).toEqual(before);
  }

  it("AS-4.1: updates the same request, which stays Pending", async () => {
    const request = await recordAs(db.prisma, "employee-1");
    const [before] = await records();
    const result = await changeAs(db.prisma, "employee-1", request, {
      leaveType: "UNPAID",
      startDate: "2027-03-09",
      endDate: "2027-03-09",
      dayPart: "MORNING",
      reason: "New fictional reason",
    });

    const details = {
      id: request.id,
      leaveType: "UNPAID",
      startDate: "2027-03-09",
      endDate: "2027-03-09",
      dayPart: "MORNING",
      halfDaysUsed: 1,
      reason: "New fictional reason",
      status: "PENDING",
      version: 2,
    };
    expect(result).toEqual({ ok: true, request: details });
    const after = await records();
    expect(after).toHaveLength(1);
    expect(after[0]).toMatchObject({
      ...details,
      employeeId: "employee-1",
      submittedAt: before.submittedAt,
    });
  });

  it("changes a half day to several full days (FR-003)", async () => {
    const request = await recordAs(db.prisma, "employee-1", {
      dayPart: "MORNING",
    });
    const result = await changeAs(db.prisma, "employee-1", request, {
      endDate: "2027-03-09",
      dayPart: "FULL",
    });
    expect(result).toMatchObject({ ok: true, request: { halfDaysUsed: 4 } });
  });

  it("AS-4.2: a refused change leaves the original", async () => {
    const request = await recordAs(db.prisma, "employee-1");
    await recordAs(db.prisma, "employee-1", {
      startDate: "2027-03-10",
      endDate: "2027-03-10",
    });
    const change = (changes: Record<string, string>) => () =>
      changeAs(db.prisma, "employee-1", request, changes);
    await expectRefused(change({ endDate: "2027-03-05" }), {
      kind: "END_BEFORE_START",
    });
    await expectRefused(change({ endDate: "2027-03-10" }), { kind: "OVERLAP" });
    await expectRefused(change({ leaveType: "" }), {
      kind: "MISSING_DETAIL",
      field: "leaveType",
    });
    await expectRefused(change({ reason: "x".repeat(501) }), {
      kind: "REASON_TOO_LONG",
    });
  });

  it.each(["employee-2", "manager-1"])(
    "AS-4.5, AS-5.3: %s cannot open or change someone else's request",
    async (userId) => {
      const request = await recordAs(db.prisma, "employee-1");
      expect(
        await getOwnRequest({
          prisma: db.prisma,
          user: findStandInUser(userId),
          id: request.id,
        }),
      ).toEqual({ ok: false, problems: [{ kind: "NOT_FOUND" }] });
      await expectRefused(
        () => changeAs(db.prisma, userId, request, { reason: "Changed" }),
        { kind: "NOT_FOUND" },
      );
    },
  );

  it("gives the owner their own request, but not without a user", async () => {
    const request = await recordAs(db.prisma, "employee-1", {
      reason: "Fictional",
    });
    const open = (userId?: string, id = request.id) =>
      getOwnRequest({ prisma: db.prisma, user: findStandInUser(userId), id });
    expect(await open("employee-1")).toEqual({ ok: true, request });
    expect(await open("employee-1", "unknown")).toEqual({
      ok: false,
      problems: [{ kind: "NOT_FOUND" }],
    });
    expect(await open()).toEqual({
      ok: false,
      problems: [{ kind: "NOT_SIGNED_IN" }],
    });
  });

  it("AS-4.7: refuses to change a withdrawn request", async () => {
    const request = await recordAs(db.prisma, "employee-1");
    const withdrawn = await withdrawAs(db.prisma, "employee-1", request.id);
    if (!withdrawn.ok) throw new Error("Not withdrawn");
    for (const version of [request, withdrawn.request]) {
      await expectRefused(
        () => changeAs(db.prisma, "employee-1", version, { reason: "New" }),
        { kind: "NO_LONGER_PENDING" },
      );
    }
  });

  it("AS-4.8: 10 of 15 days can become 12, leaving 3", async () => {
    const request = await recordAs(db.prisma, "employee-1", {
      endDate: "2027-03-19",
    });
    const result = await changeAs(db.prisma, "employee-1", request, {
      endDate: "2027-03-23",
    });
    expect(result).toMatchObject({ ok: true, request: { halfDaysUsed: 24 } });
    expect(
      await submitAs(db.prisma, "employee-1", {
        startDate: "2027-04-05",
        endDate: "2027-04-08",
      }),
    ).toMatchObject({
      problems: [{ kind: "NOT_ENOUGH_BALANCE", availableHalfDays: 6 }],
    });
  });

  it("AS-4.9: a request that has started keeps its start date", async () => {
    const request = await recordAs(db.prisma, "employee-1");
    const result = await changeAs(
      db.prisma,
      "employee-1",
      request,
      { endDate: "2027-03-10" },
      "2027-03-09",
    );
    expect(result).toMatchObject({
      ok: true,
      request: { startDate: "2027-03-08", endDate: "2027-03-10" },
    });
  });

  it("AS-4.10: refuses past Sick leave changed to Annual", async () => {
    const request = await recordAs(db.prisma, "employee-1", {
      leaveType: "SICK",
      startDate: "2027-02-26",
      endDate: "2027-02-26",
    });
    await expectRefused(
      () => changeAs(db.prisma, "employee-1", request, { leaveType: "ANNUAL" }),
      { kind: "STARTS_TOO_EARLY" },
    );
  });

  it("AS-4.11: refuses an outdated version and keeps the first change", async () => {
    const request = await recordAs(db.prisma, "employee-1");
    const first = await changeAs(db.prisma, "employee-1", request, {
      reason: "First",
    });
    expect(first.ok).toBe(true);
    for (const version of [String(request.version), "", "9"]) {
      await expectRefused(
        () =>
          changeAs(db.prisma, "employee-1", request, {
            reason: "Second",
            version,
          }),
        { kind: "OUTDATED_VERSION" },
      );
    }
  });

  it("refuses a form that was opened for someone else (R2)", async () => {
    const request = await recordAs(db.prisma, "employee-1");
    await expectRefused(
      () =>
        changeAs(db.prisma, "employee-1", request, {
          formUserId: "employee-2",
          reason: "Changed",
        }),
      { kind: "USER_SWITCHED" },
    );
  });

  it("refuses without a user (FR-001)", async () => {
    const request = await recordAs(db.prisma, "employee-1");
    await expectRefused(
      () => changeAs(db.prisma, "employee-99", request, { reason: "Changed" }),
      { kind: "NOT_SIGNED_IN" },
    );
  });

  it("leaves the original and reveals nothing when saving fails (FR-013)", async () => {
    const request = await recordAs(db.prisma, "employee-1");
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    await db.prisma.$executeRawUnsafe(
      `CREATE TRIGGER fail_update AFTER UPDATE ON "LeaveRequest"
       BEGIN SELECT RAISE(FAIL, 'simulated failure'); END`,
    );
    try {
      await expectRefused(
        () =>
          changeAs(db.prisma, "employee-1", request, {
            reason: "Private words",
          }),
        { kind: "NOT_SAVED" },
      );
      expect(JSON.stringify(log.mock.calls)).not.toContain("Private words");
    } finally {
      await db.prisma.$executeRawUnsafe("DROP TRIGGER fail_update");
      log.mockRestore();
    }
  });

  describe("at the same time (R8)", () => {
    it("saves only one of two changes to the same version", async () => {
      const request = await recordAs(db.prisma, "employee-1");
      const results = await Promise.all(
        ["One", "Two"].map((reason) =>
          changeAs(db.prisma, "employee-1", request, { reason }),
        ),
      );
      expect(results.filter((result) => result.ok)).toHaveLength(1);
      expect((await records())[0].version).toBe(2);
    });

    it("a change and a new request never exceed the balance", async () => {
      // 5 days become 10, while 10 others are requested, of 15.
      const request = await recordAs(db.prisma, "employee-1", {
        endDate: "2027-03-12",
      });
      const results = await Promise.all([
        changeAs(db.prisma, "employee-1", request, { endDate: "2027-03-19" }),
        submitAs(db.prisma, "employee-1", {
          startDate: "2027-04-05",
          endDate: "2027-04-16",
        }),
      ]);
      expect(results.filter((result) => result.ok)).toHaveLength(1);
      const used = (await records()).reduce(
        (sum, record) => sum + record.halfDaysUsed,
        0,
      );
      expect(used).toBeLessThanOrEqual(30);
    });

    it("a change and a new request never overlap", async () => {
      const request = await recordAs(db.prisma, "employee-1");
      const results = await Promise.all([
        changeAs(db.prisma, "employee-1", request, { endDate: "2027-03-10" }),
        submitAs(db.prisma, "employee-1", {
          startDate: "2027-03-10",
          endDate: "2027-03-11",
        }),
      ]);
      expect(results.filter((result) => result.ok)).toHaveLength(1);
      expect(results.find((result) => !result.ok)).toMatchObject({
        problems: [{ kind: "OVERLAP" }],
      });
    });
  });
});
