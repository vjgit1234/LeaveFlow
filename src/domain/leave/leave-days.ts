import { dayOfWeek, toDayNumber, type CalendarDate } from "./calendar-date";
import { countObservedHolidayWeekdays } from "./federal-holidays";

export type DayPart = "FULL" | "MORNING" | "AFTERNOON";

export interface LeavePeriod {
  startDate: CalendarDate;
  endDate: CalendarDate;
  dayPart: DayPart;
}

/** Mondays to Fridays from start to end, without visiting each day. */
function countWeekdays(startDate: CalendarDate, endDate: CalendarDate): number {
  const totalDays = toDayNumber(endDate) - toDayNumber(startDate) + 1;
  const fullWeeks = Math.floor(totalDays / 7);
  const firstWeekday = dayOfWeek(startDate);
  let weekdays = fullWeeks * 5;
  for (let offset = 0; offset < totalDays % 7; offset++) {
    const weekday = (firstWeekday + offset) % 7;
    if (weekday !== 0 && weekday !== 6) {
      weekdays++;
    }
  }
  return weekdays;
}

/**
 * How much leave a period uses, in half days: 2 = one day (FR-003, FR-006).
 * Weekends and federal holidays do not count. Both dates must exist; a period
 * that ends before it starts uses 0.
 */
export function countHalfDaysUsed(period: LeavePeriod): number {
  const { startDate, endDate, dayPart } = period;
  if (endDate < startDate) {
    return 0;
  }
  const days =
    countWeekdays(startDate, endDate) -
    countObservedHolidayWeekdays(startDate, endDate);
  return dayPart === "FULL" ? days * 2 : days;
}
