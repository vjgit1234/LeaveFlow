import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { listOwnRequests } from "@/application/leave-requests/list-own-requests";
import { findStandInUser } from "@/application/stand-in-users";
import { recordAs, withdrawAs } from "./leave-request-helpers";
import { createTestDatabase, type TestDatabase } from "./test-database";

describe("listing own requests", () => {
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
    listOwnRequests({ prisma: db.prisma, user: findStandInUser(userId) });

  it("AS-3.1: shows all details, newest submission first", async () => {
    // Submitted in an order that differs from the order of the dates.
    const first = await recordAs(db.prisma, "employee-1", {
      startDate: "2027-03-15",
      endDate: "2027-03-16",
      reason: "Fictional",
    });
    const second = await recordAs(db.prisma, "employee-1", {
      leaveType: "SICK",
      dayPart: "MORNING",
    });
    const third = await recordAs(db.prisma, "employee-1", {
      leaveType: "UNPAID",
      startDate: "2027-03-22",
      endDate: "2027-03-22",
    });
    // Set the times, so that the test does not depend on the clock.
    for (const [minute, { id }] of [first, second, third].entries()) {
      await db.prisma.leaveRequest.update({
        where: { id },
        data: { submittedAt: new Date(Date.UTC(2027, 2, 1, 12, minute)) },
      });
    }
    await withdrawAs(db.prisma, "employee-1", third.id);

    expect(await listAs("employee-1")).toEqual({
      ok: true,
      requests: [{ ...third, status: "WITHDRAWN", version: 2 }, second, first],
    });
    expect(first).toMatchObject({
      leaveType: "ANNUAL",
      startDate: "2027-03-15",
      endDate: "2027-03-16",
      dayPart: "FULL",
      halfDaysUsed: 4,
      status: "PENDING",
      reason: "Fictional",
    });
  });

  it("AS-3.2: leaves out other people's requests", async () => {
    await recordAs(db.prisma, "employee-2");
    const own = await recordAs(db.prisma, "manager-1");
    expect(await listAs("employee-1")).toEqual({ ok: true, requests: [] });
    expect(await listAs("manager-1")).toEqual({ ok: true, requests: [own] });
  });

  it("refuses without a user (FR-001)", async () => {
    await recordAs(db.prisma, "employee-1");
    expect(await listAs()).toEqual({ ok: false, problem: "NOT_SIGNED_IN" });
  });
});
