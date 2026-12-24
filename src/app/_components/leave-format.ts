import type { RequestStatus } from "@/application/leave-requests/views";
import type { LeaveType } from "@/domain/leave/balances";
import type { CalendarDate } from "@/domain/leave/calendar-date";
import type { DayPart, LeavePeriod } from "@/domain/leave/leave-days";

// How leave details are worded on every page.

export const LEAVE_TYPE_LABELS: Record<LeaveType, string> = {
  ANNUAL: "Annual",
  SICK: "Sick",
  UNPAID: "Unpaid",
};

export const DAY_PART_LABELS: Record<DayPart, string> = {
  FULL: "Full day",
  MORNING: "Morning",
  AFTERNOON: "Afternoon",
};

export const STATUS_LABELS: Record<RequestStatus, string> = {
  PENDING: "Pending",
  WITHDRAWN: "Withdrawn",
};

const dateFormat = new Intl.DateTimeFormat("en-US", {
  timeZone: "UTC",
  weekday: "short",
  year: "numeric",
  month: "short",
  day: "numeric",
});

export function formatDate(date: CalendarDate): string {
  return dateFormat.format(new Date(`${date}T00:00:00Z`));
}

/** For example "Mon, Jan 4, 2027 (morning)". */
export function formatPeriod(period: LeavePeriod): string {
  const { startDate, endDate, dayPart } = period;
  if (startDate !== endDate) {
    return `${formatDate(startDate)} to ${formatDate(endDate)}`;
  }
  return dayPart === "FULL"
    ? formatDate(startDate)
    : `${formatDate(startDate)} (${DAY_PART_LABELS[dayPart].toLowerCase()})`;
}

export function formatDays(halfDays: number): string {
  return halfDays === 2 ? "1 day" : `${halfDays / 2} days`;
}
