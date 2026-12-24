import { availableHalfDays, type LeaveType } from "./balances";
import { addDays, sameDateNextYear, type CalendarDate } from "./calendar-date";
import { countHalfDaysUsed, type LeavePeriod } from "./leave-days";

const SICK_LEAVE_DAYS_BACK = 7;

/** The details that the rules need; null when missing or not recognised. */
export interface CheckedDetails {
  leaveType: LeaveType | null;
  startDate: CalendarDate | null;
  endDate: CalendarDate | null;
  dayPart: LeavePeriod["dayPart"] | null;
}

export interface PendingRequest extends LeavePeriod {
  id: string;
  leaveType: LeaveType;
  halfDaysUsed: number;
}

export type OverlappedRequest = LeavePeriod & { leaveType: LeaveType };

export type RuleProblem =
  | { kind: "END_BEFORE_START" }
  | { kind: "HALF_DAY_OVER_SEVERAL_DATES" }
  | {
      kind: "STARTS_TOO_EARLY";
      leaveType: LeaveType;
      earliestDate: CalendarDate;
    }
  | { kind: "STARTS_TOO_LATE"; latestDate: CalendarDate }
  | { kind: "NO_LEAVE_DAYS" }
  | { kind: "OVERLAP"; requests: OverlappedRequest[] }
  | {
      kind: "NOT_ENOUGH_BALANCE";
      leaveType: LeaveType;
      requestedHalfDays: number;
      availableHalfDays: number;
    };

function checkStartDate(
  startDate: CalendarDate,
  leaveType: LeaveType | null,
  today: CalendarDate,
): RuleProblem[] {
  const latestDate = sameDateNextYear(today);
  if (startDate > latestDate) {
    return [{ kind: "STARTS_TOO_LATE", latestDate }];
  }
  if (leaveType) {
    const earliestDate =
      leaveType === "SICK" ? addDays(today, -SICK_LEAVE_DAYS_BACK) : today;
    if (startDate < earliestDate) {
      return [{ kind: "STARTS_TOO_EARLY", leaveType, earliestDate }];
    }
  }
  return [];
}

function overlaps(a: LeavePeriod, b: LeavePeriod): boolean {
  if (a.startDate > b.endDate || b.startDate > a.endDate) {
    return false;
  }
  // A morning and an afternoon can share a date (FR-007).
  const parts = [a.dayPart, b.dayPart];
  return !(parts.includes("MORNING") && parts.includes("AFTERNOON"));
}

/**
 * Checks a new or changed request against every rule and reports all problems
 * together. A rule is skipped when a value that it needs is missing or invalid.
 */
export function checkRequest(
  details: CheckedDetails,
  context: {
    today: CalendarDate;
    /** The same person's Pending requests. */
    pendingRequests: readonly PendingRequest[];
    /** The request as recorded, when it is being changed. */
    original?: Pick<PendingRequest, "id" | "leaveType" | "startDate">;
  },
): RuleProblem[] {
  const { leaveType, startDate, endDate, dayPart } = details;
  const { today, original } = context;
  // A changed request is not compared with itself (FR-007, FR-008).
  const pendingRequests = context.pendingRequests.filter(
    (other) => other.id !== original?.id,
  );
  const problems: RuleProblem[] = [];

  // A change may keep its start date if the leave type stays the same (FR-005).
  const keepsStart =
    original !== undefined &&
    startDate === original.startDate &&
    leaveType === original.leaveType;
  if (startDate && !keepsStart) {
    problems.push(...checkStartDate(startDate, leaveType, today));
  }
  if (!startDate || !endDate) {
    return problems;
  }
  if (endDate < startDate) {
    return [...problems, { kind: "END_BEFORE_START" }];
  }
  if (!dayPart) {
    return problems;
  }
  if (dayPart !== "FULL" && startDate !== endDate) {
    return [...problems, { kind: "HALF_DAY_OVER_SEVERAL_DATES" }];
  }

  const period = { startDate, endDate, dayPart };
  const requestedHalfDays = countHalfDaysUsed(period);
  if (requestedHalfDays === 0) {
    problems.push({ kind: "NO_LEAVE_DAYS" });
  }

  const overlapped = pendingRequests.filter((other) => overlaps(period, other));
  if (overlapped.length > 0) {
    problems.push({
      kind: "OVERLAP",
      requests: overlapped.map((other) => ({
        leaveType: other.leaveType,
        startDate: other.startDate,
        endDate: other.endDate,
        dayPart: other.dayPart,
      })),
    });
  }

  if (leaveType) {
    const available = availableHalfDays(leaveType, pendingRequests);
    if (requestedHalfDays > available) {
      problems.push({
        kind: "NOT_ENOUGH_BALANCE",
        leaveType,
        requestedHalfDays,
        availableHalfDays: available,
      });
    }
  }
  return problems;
}
