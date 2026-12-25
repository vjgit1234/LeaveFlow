import { describe, expect, it } from "vitest";
import {
  checkRequest,
  type CheckedDetails,
  type PendingRequest,
} from "@/domain/leave/request-rules";

// A Monday. March 2027 has no federal holidays.
const TODAY = "2027-03-01";

function check(
  details: Partial<CheckedDetails>,
  pendingRequests: PendingRequest[] = [],
  today = TODAY,
) {
  const valid: CheckedDetails = {
    leaveType: "ANNUAL",
    startDate: "2027-03-08",
    endDate: "2027-03-08",
    dayPart: "FULL",
  };
  return checkRequest({ ...valid, ...details }, { today, pendingRequests });
}

function pending(details: Partial<PendingRequest>): PendingRequest {
  return {
    id: "other-request",
    leaveType: "ANNUAL",
    startDate: "2027-03-08",
    endDate: "2027-03-08",
    dayPart: "FULL",
    halfDaysUsed: 2,
    ...details,
  };
}

const oneDay = (date: string) => ({ startDate: date, endDate: date });

it("accepts a valid request", () => {
  expect(check({})).toEqual([]);
});

describe("dates and half days (FR-003)", () => {
  it("AS-2.2: refuses an end before the start", () => {
    expect(check({ startDate: "2027-03-09", endDate: "2027-03-08" })).toEqual([
      { kind: "END_BEFORE_START" },
    ]);
  });

  it.each(["MORNING", "AFTERNOON"] as const)(
    "AS-1.10: refuses a %s over several dates",
    (dayPart) => {
      expect(check({ endDate: "2027-03-09", dayPart })).toEqual([
        { kind: "HALF_DAY_OVER_SEVERAL_DATES" },
      ]);
    },
  );

  it("accepts a morning on a single date", () => {
    expect(check({ dayPart: "MORNING" })).toEqual([]);
  });
});

describe("start date (FR-005)", () => {
  it.each(["ANNUAL", "UNPAID"] as const)(
    "AS-2.9: %s leave starts today or later",
    (leaveType) => {
      // Tuesday, so that yesterday is a working day.
      const today = "2027-03-02";
      expect(check({ leaveType, ...oneDay(today) }, [], today)).toEqual([]);
      expect(check({ leaveType, ...oneDay("2027-03-01") }, [], today)).toEqual([
        { kind: "STARTS_TOO_EARLY", leaveType, earliestDate: today },
      ]);
    },
  );

  it("AS-1.8, AS-2.10: Sick leave starts at most 7 days back", () => {
    const today = "2027-03-10";
    const sick = { leaveType: "SICK" } as const;
    expect(check({ ...sick, ...oneDay("2027-03-03") }, [], today)).toEqual([]);
    expect(check({ ...sick, ...oneDay("2027-03-02") }, [], today)).toEqual([
      {
        kind: "STARTS_TOO_EARLY",
        leaveType: "SICK",
        earliestDate: "2027-03-03",
      },
    ]);
  });

  it.each(["ANNUAL", "SICK", "UNPAID"] as const)(
    "AS-2.14: %s leave starts at most 12 months ahead",
    (leaveType) => {
      expect(check({ leaveType, ...oneDay("2028-03-01") })).toEqual([]);
      expect(check({ leaveType, ...oneDay("2028-03-02") })).toEqual([
        { kind: "STARTS_TOO_LATE", latestDate: "2028-03-01" },
      ]);
    },
  );

  it("limits the start to 28 February when today is 29 February", () => {
    const today = "2028-02-29";
    expect(check(oneDay("2029-02-28"), [], today)).toEqual([]);
    expect(check(oneDay("2029-03-01"), [], today)).toEqual([
      { kind: "STARTS_TOO_LATE", latestDate: "2029-02-28" },
    ]);
  });
});

describe("leave days (FR-006)", () => {
  it.each([
    ["a weekend", "2027-03-06", "2027-03-07"],
    ["a federal holiday", "2027-05-31", "2027-05-31"],
  ])("AS-2.13: refuses only %s", (_name, startDate, endDate) => {
    expect(check({ startDate, endDate })).toEqual([{ kind: "NO_LEAVE_DAYS" }]);
  });
});

describe("overlap (FR-007)", () => {
  it.each([
    ["the last day", "2027-03-12", "2027-03-15"],
    ["the first day", "2027-03-05", "2027-03-08"],
    ["all days", "2027-03-05", "2027-03-15"],
    ["days inside", "2027-03-09", "2027-03-10"],
  ])("AS-2.11: refuses sharing %s, for any type", (_name, start, end) => {
    const other = pending({
      leaveType: "UNPAID",
      endDate: "2027-03-12",
      halfDaysUsed: 10,
    });
    expect(check({ startDate: start, endDate: end }, [other])).toEqual([
      {
        kind: "OVERLAP",
        requests: [
          {
            leaveType: "UNPAID",
            startDate: "2027-03-08",
            endDate: "2027-03-12",
            dayPart: "FULL",
          },
        ],
      },
    ]);
  });

  it("accepts neighbouring dates", () => {
    expect(check(oneDay("2027-03-09"), [pending({})])).toEqual([]);
    expect(check(oneDay("2027-03-05"), [pending({})])).toEqual([]);
  });

  it("AS-2.16: accepts a morning and an afternoon on one date", () => {
    const morning = pending({ dayPart: "MORNING", halfDaysUsed: 1 });
    const afternoon = pending({ dayPart: "AFTERNOON", halfDaysUsed: 1 });
    expect(check({ dayPart: "AFTERNOON" }, [morning])).toEqual([]);
    expect(check({ dayPart: "MORNING" }, [afternoon])).toEqual([]);
  });

  it.each(["FULL", "MORNING"] as const)(
    "AS-2.17: refuses %s on the date of a morning request",
    (dayPart) => {
      const morning = pending({ dayPart: "MORNING", halfDaysUsed: 1 });
      expect(check({ dayPart }, [morning])).toEqual([
        {
          kind: "OVERLAP",
          requests: [expect.objectContaining({ dayPart: "MORNING" })],
        },
      ]);
    },
  );
});

describe("balance (FR-008)", () => {
  it("AS-2.5, AS-2.6: allows exactly the balance, but no more", () => {
    // 15 weekdays, then 16.
    expect(check({ endDate: "2027-03-26" })).toEqual([]);
    expect(check({ endDate: "2027-03-29" })).toEqual([
      {
        kind: "NOT_ENOUGH_BALANCE",
        leaveType: "ANNUAL",
        requestedHalfDays: 32,
        availableHalfDays: 30,
      },
    ]);
  });

  it.each(["SICK", "UNPAID"] as const)("gives 10 days of %s", (leaveType) => {
    expect(check({ leaveType, endDate: "2027-03-19" })).toEqual([]);
    expect(check({ leaveType, endDate: "2027-03-22" })).toEqual([
      expect.objectContaining({ availableHalfDays: 20, requestedHalfDays: 22 }),
    ]);
  });

  it("AS-2.18: refuses 1 day when 0.5 is available", () => {
    const used = pending({ ...oneDay("2027-06-01"), halfDaysUsed: 29 });
    expect(check({ dayPart: "MORNING" }, [used])).toEqual([]);
    expect(check({}, [used])).toEqual([
      {
        kind: "NOT_ENOUGH_BALANCE",
        leaveType: "ANNUAL",
        requestedHalfDays: 2,
        availableHalfDays: 1,
      },
    ]);
  });
});

describe("several problems", () => {
  it("reports them together", () => {
    const kinds = check({ startDate: "2027-02-26", endDate: "2027-03-26" }, [
      pending({}),
    ]).map((problem) => problem.kind);
    expect(kinds).toEqual([
      "STARTS_TOO_EARLY",
      "OVERLAP",
      "NOT_ENOUGH_BALANCE",
    ]);
  });

  it("skips only the rules whose values are missing", () => {
    expect(check({ leaveType: null, startDate: "2027-03-09" }, [])).toEqual([
      { kind: "END_BEFORE_START" },
    ]);
    expect(check({ endDate: null, startDate: "2027-02-26" })).toEqual([
      expect.objectContaining({ kind: "STARTS_TOO_EARLY" }),
    ]);
  });
});
