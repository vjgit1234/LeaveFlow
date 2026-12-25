import type { LeaveType } from "@/domain/leave/balances";
import {
  isCalendarDate,
  type CalendarDate,
} from "@/domain/leave/calendar-date";
import type { DayPart } from "@/domain/leave/leave-days";
import type { CheckedDetails } from "@/domain/leave/request-rules";

export const MAX_REASON_LENGTH = 500;

const LEAVE_TYPES: readonly LeaveType[] = ["ANNUAL", "SICK", "UNPAID"];
const DAY_PARTS: readonly DayPart[] = ["FULL", "MORNING", "AFTERNOON"];

export type DetailProblem =
  | { kind: "MISSING_DETAIL"; field: keyof CheckedDetails }
  | { kind: "INVALID_DETAIL"; field: keyof CheckedDetails }
  | { kind: "REASON_TOO_LONG"; length: number; maxLength: number };

export interface ParsedDetails {
  details: CheckedDetails & { reason: string | null };
  problems: DetailProblem[];
}

/** Reads a request form. Values that cannot be used become null (R11). */
export function parseDetails(form: FormData): ParsedDetails {
  const problems: DetailProblem[] = [];

  function read<T extends string>(
    field: keyof CheckedDetails,
    isValid: (text: string) => text is T,
  ): T | null {
    const value = form.get(field);
    if (value === null || value === "") {
      problems.push({ kind: "MISSING_DETAIL", field });
      return null;
    }
    if (typeof value !== "string" || !isValid(value)) {
      problems.push({ kind: "INVALID_DETAIL", field });
      return null;
    }
    return value;
  }
  const oneOf =
    <T extends string>(allowed: readonly T[]) =>
    (text: string): text is T =>
      (allowed as readonly string[]).includes(text);
  const isDate = (text: string): text is CalendarDate => isCalendarDate(text);

  const leaveType = read("leaveType", oneOf(LEAVE_TYPES));
  const startDate = read("startDate", isDate);
  const endDate = read("endDate", isDate);
  const dayPart = read("dayPart", oneOf(DAY_PARTS));

  // Browsers send each line break as two characters; count it as one.
  const rawReason = form.get("reason");
  const reason =
    typeof rawReason === "string"
      ? rawReason.replaceAll("\r\n", "\n").trim()
      : "";
  if (reason.length > MAX_REASON_LENGTH) {
    problems.push({
      kind: "REASON_TOO_LONG",
      length: reason.length,
      maxLength: MAX_REASON_LENGTH,
    });
  }

  return {
    details: { leaveType, startDate, endDate, dayPart, reason: reason || null },
    problems,
  };
}
