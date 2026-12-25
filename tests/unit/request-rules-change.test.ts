import { describe, expect, it } from "vitest";
import type { LeaveType } from "@/domain/leave/balances";
import {
  checkRequest,
  type CheckedDetails,
  type PendingRequest,
} from "@/domain/leave/request-rules";

// A Wednesday. March 2027 has no federal holidays.
const TODAY = "2027-03-10";
const YESTERDAY = "2027-03-09";

function recorded(details: Partial<PendingRequest> = {}): PendingRequest {
  return {
    id: "changed-request",
    leaveType: "ANNUAL",
    startDate: YESTERDAY,
    endDate: YESTERDAY,
    dayPart: "FULL",
    halfDaysUsed: 2,
    ...details,
  };
}

/** Changes a recorded request; anything not given stays as it was. */
function change(
  original: PendingRequest,
  details: Partial<CheckedDetails>,
  others: PendingRequest[] = [],
  today = TODAY,
) {
  const { leaveType, startDate, endDate, dayPart } = original;
  return checkRequest(
    { leaveType, startDate, endDate, dayPart, ...details },
    { today, pendingRequests: [original, ...others], original },
  );
}

describe("start date of a changed request (FR-005)", () => {
  it.each(["ANNUAL", "SICK", "UNPAID"] as const)(
    "AS-4.9: %s leave that has started keeps its start date",
    (leaveType) => {
      // Long enough ago to break the rule for Sick leave too.
      const original = recorded({
        leaveType,
        startDate: "2027-03-01",
        endDate: "2027-03-01",
      });
      expect(change(original, { endDate: "2027-03-03" })).toEqual([]);
    },
  );

  it("refuses a new start date that breaks the rule", () => {
    expect(change(recorded(), { startDate: "2027-03-08" })).toEqual([
      { kind: "STARTS_TOO_EARLY", leaveType: "ANNUAL", earliestDate: TODAY },
    ]);
    expect(
      change(recorded(), { startDate: "2028-03-13", endDate: "2028-03-13" }),
    ).toEqual([{ kind: "STARTS_TOO_LATE", latestDate: "2028-03-10" }]);
  });

  it.each(["ANNUAL", "UNPAID"] as const)(
    "AS-4.10: refuses past Sick leave changed to %s",
    (leaveType) => {
      const original = recorded({ leaveType: "SICK" });
      expect(change(original, { leaveType })).toEqual([
        { kind: "STARTS_TOO_EARLY", leaveType, earliestDate: TODAY },
      ]);
    },
  );

  it("accepts a new type when the start date fits its rule", () => {
    expect(change(recorded(), { leaveType: "SICK" })).toEqual([]);
  });
});

describe("the request itself", () => {
  const days = (leaveType: LeaveType, endDate: string, halfDaysUsed: number) =>
    recorded({ leaveType, startDate: TODAY, endDate, halfDaysUsed });

  it("AS-4.8: does not count against its balance or dates", () => {
    // 10 days changed to 12, then to 15 and 16, of 15.
    const original = days("ANNUAL", "2027-03-23", 20);
    expect(change(original, { endDate: "2027-03-25" })).toEqual([]);
    expect(change(original, { endDate: "2027-03-30" })).toEqual([]);
    expect(change(original, { endDate: "2027-03-31" })).toEqual([
      {
        kind: "NOT_ENOUGH_BALANCE",
        leaveType: "ANNUAL",
        requestedHalfDays: 32,
        availableHalfDays: 30,
      },
    ]);
  });

  it("still counts other requests", () => {
    const other = recorded({
      id: "other-request",
      startDate: "2027-03-15",
      endDate: "2027-03-16",
      halfDaysUsed: 4,
    });
    const original = days("ANNUAL", TODAY, 2);
    expect(change(original, { endDate: "2027-03-15" }, [other])).toEqual([
      {
        kind: "OVERLAP",
        requests: [expect.objectContaining({ startDate: "2027-03-15" })],
      },
    ]);
    const farOther = { ...other, startDate: "2027-06-01" };
    expect(
      change(original, { endDate: "2027-03-29" }, [
        { ...farOther, endDate: "2027-06-02" },
      ]),
    ).toEqual([
      expect.objectContaining({
        kind: "NOT_ENOUGH_BALANCE",
        requestedHalfDays: 28,
        availableHalfDays: 26,
      }),
    ]);
  });
});
