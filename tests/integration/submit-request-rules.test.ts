import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { submitAs } from "./leave-request-helpers";
import { createTestDatabase, type TestDatabase } from "./test-database";

const USER = "employee-1";

describe("refusing a leave request", () => {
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

  const submit = (changes: Record<string, string>) =>
    submitAs(db.prisma, USER, changes);
  const count = () => db.prisma.leaveRequest.count();

  async function expectAccepted(changes: Record<string, string>) {
    expect(await submit(changes)).toMatchObject({ ok: true });
  }

  it.each(["leaveType", "startDate", "endDate", "dayPart"])(
    "AS-2.1: identifies a missing %s",
    async (field) => {
      const result = await submit({ [field]: "" });
      expect(result).toEqual({
        ok: false,
        problems: [{ kind: "MISSING_DETAIL", field }],
      });
      expect(await count()).toBe(0);
    },
  );

  it.each([
    ["leaveType", "PARENTAL"],
    ["startDate", "2027-02-30"],
    ["endDate", "next week"],
    ["dayPart", "EVENING"],
  ])("refuses an unknown value for %s", async (field, value) => {
    const result = await submit({ [field]: value });
    expect(result).toEqual({
      ok: false,
      problems: [{ kind: "INVALID_DETAIL", field }],
    });
    expect(await count()).toBe(0);
  });

  it("AS-2.2: refuses an end before the start", async () => {
    const result = await submit({ endDate: "2027-03-05" });
    expect(result).toEqual({
      ok: false,
      problems: [{ kind: "END_BEFORE_START" }],
    });
    expect(await count()).toBe(0);
  });

  it("AS-2.5: refuses 16 of 15 days", async () => {
    const result = await submit({ endDate: "2027-03-29" });
    expect(result).toEqual({
      ok: false,
      problems: [
        {
          kind: "NOT_ENOUGH_BALANCE",
          leaveType: "ANNUAL",
          requestedHalfDays: 32,
          availableHalfDays: 30,
        },
      ],
    });
    expect(await count()).toBe(0);
  });

  it("AS-2.6, AS-2.8: accepts exactly 15 days, then other types", async () => {
    await expectAccepted({ endDate: "2027-03-26" });
    const april = { startDate: "2027-04-05", endDate: "2027-04-05" };
    expect(await submit(april)).toMatchObject({
      ok: false,
      problems: [{ kind: "NOT_ENOUGH_BALANCE", availableHalfDays: 0 }],
    });
    await expectAccepted({ ...april, leaveType: "SICK" });
    await expectAccepted({
      leaveType: "UNPAID",
      startDate: "2027-04-06",
      endDate: "2027-04-06",
    });
  });

  it("AS-2.7: Pending requests reduce the balance", async () => {
    await expectAccepted({ endDate: "2027-03-19" });
    const result = await submit({
      startDate: "2027-03-22",
      endDate: "2027-03-29",
    });
    expect(result).toMatchObject({
      ok: false,
      problems: [
        {
          kind: "NOT_ENOUGH_BALANCE",
          requestedHalfDays: 12,
          availableHalfDays: 10,
        },
      ],
    });
    expect(await count()).toBe(1);
  });

  it("another person's requests do not count", async () => {
    await submitAs(db.prisma, "employee-2", { endDate: "2027-03-26" });
    await expectAccepted({ endDate: "2027-03-26" });
  });

  it("AS-2.11: identifies the request that it overlaps", async () => {
    await expectAccepted({ endDate: "2027-03-10" });
    const result = await submit({
      leaveType: "SICK",
      startDate: "2027-03-10",
      endDate: "2027-03-11",
    });
    expect(result).toEqual({
      ok: false,
      problems: [
        {
          kind: "OVERLAP",
          requests: [
            {
              leaveType: "ANNUAL",
              startDate: "2027-03-08",
              endDate: "2027-03-10",
              dayPart: "FULL",
            },
          ],
        },
      ],
    });
    expect(await count()).toBe(1);
  });

  it("AS-2.12: ignores a Withdrawn request", async () => {
    await expectAccepted({ endDate: "2027-03-26" });
    await db.prisma.leaveRequest.updateMany({ data: { status: "WITHDRAWN" } });
    await expectAccepted({ endDate: "2027-03-26" });
  });

  it("AS-2.16: a morning and an afternoon can share a date", async () => {
    await expectAccepted({ dayPart: "MORNING" });
    await expectAccepted({ dayPart: "AFTERNOON" });
    expect(await count()).toBe(2);
  });

  it("AS-2.15: accepts a reason of 500 characters, but not 501", async () => {
    expect(await submit({ reason: "x".repeat(501) })).toEqual({
      ok: false,
      problems: [{ kind: "REASON_TOO_LONG", length: 501, maxLength: 500 }],
    });
    expect(await count()).toBe(0);
    // Line breaks arrive as two characters but count as one.
    await expectAccepted({
      reason: `${"x".repeat(249)}\r\n${"x".repeat(250)}`,
    });
  });

  it("reports missing details and broken rules together", async () => {
    const result = await submit({
      leaveType: "",
      endDate: "2027-03-05",
      reason: "x".repeat(501),
    });
    expect(result).toMatchObject({
      ok: false,
      problems: [
        { kind: "MISSING_DETAIL", field: "leaveType" },
        { kind: "REASON_TOO_LONG" },
        { kind: "END_BEFORE_START" },
      ],
    });
  });
});
