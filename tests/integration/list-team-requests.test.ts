import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { listTeamRequests } from "@/application/leave-requests/list-team-requests";
import { findStandInUser } from "@/application/stand-in-users";
import { recordAs, withdrawAs } from "./leave-request-helpers";
import { createTestDatabase, type TestDatabase } from "./test-database";

describe("listing employees' requests", () => {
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

  const listAs = (userId?: string) =>
    listTeamRequests({ prisma: db.prisma, user: findStandInUser(userId) });

  it("AS-5.1, AS-5.2: shows the manager every detail except the reason", async () => {
    const requests = [
      await recordAs(db.prisma, "employee-1", { reason: "Private words" }),
      await recordAs(db.prisma, "employee-2", { dayPart: "AFTERNOON" }),
      await recordAs(db.prisma, "employee-3", {
        leaveType: "SICK",
        endDate: "2027-03-09",
      }),
    ];
    for (const [minute, { id }] of requests.entries()) {
      await db.prisma.leaveRequest.update({
        where: { id },
        data: { submittedAt: new Date(Date.UTC(2027, 2, 1, 12, minute)) },
      });
    }
    await withdrawAs(db.prisma, "employee-3", requests[2].id);
    await recordAs(db.prisma, "manager-1");

    // toStrictEqual also refuses extra fields that are undefined, so nothing
    // can show whether a reason exists.
    expect(await listAs("manager-1")).toStrictEqual({
      ok: true,
      requests: [
        {
          employeeName: "Casey Placeholder",
          leaveType: "SICK",
          startDate: "2027-03-08",
          endDate: "2027-03-09",
          dayPart: "FULL",
          halfDaysUsed: 4,
          status: "WITHDRAWN",
        },
        {
          employeeName: "Blake Sample",
          leaveType: "ANNUAL",
          startDate: "2027-03-08",
          endDate: "2027-03-08",
          dayPart: "AFTERNOON",
          halfDaysUsed: 1,
          status: "PENDING",
        },
        {
          employeeName: "Avery Example",
          leaveType: "ANNUAL",
          startDate: "2027-03-08",
          endDate: "2027-03-08",
          dayPart: "FULL",
          halfDaysUsed: 2,
          status: "PENDING",
        },
      ],
    });
  });

  it("AS-5.4: refuses an employee, or no user", async () => {
    await recordAs(db.prisma, "employee-1");
    expect(await listAs("employee-1")).toEqual({
      ok: false,
      problem: "NOT_MANAGER",
    });
    expect(await listAs()).toEqual({ ok: false, problem: "NOT_SIGNED_IN" });
  });
});
