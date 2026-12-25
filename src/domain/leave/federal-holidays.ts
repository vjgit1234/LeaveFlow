import { addDays, dayOfWeek, type CalendarDate } from "./calendar-date";

const SUNDAY = 0;
const MONDAY = 1;
const THURSDAY = 4;
const FRIDAY = 5;
const SATURDAY = 6;

const HOLIDAYS_PER_YEAR = 11;

function dateOf(year: number, month: number, day: number): CalendarDate {
  const pad = (value: number, length: number) =>
    String(value).padStart(length, "0");
  return `${pad(year, 4)}-${pad(month, 2)}-${pad(day, 2)}`;
}

/** For example, the third Monday of January. */
function nthWeekday(
  year: number,
  month: number,
  weekday: number,
  n: number,
): CalendarDate {
  const first = dateOf(year, month, 1);
  const offset = (weekday - dayOfWeek(first) + 7) % 7;
  return addDays(first, offset + (n - 1) * 7);
}

function lastMondayOfMay(year: number): CalendarDate {
  const last = dateOf(year, 5, 31);
  return addDays(last, -((dayOfWeek(last) - MONDAY + 7) % 7));
}

/** The 11 US federal holidays on their actual dates. */
export function federalHolidays(year: number): CalendarDate[] {
  return [
    dateOf(year, 1, 1), // New Year's Day
    nthWeekday(year, 1, MONDAY, 3), // Martin Luther King Jr. Day
    nthWeekday(year, 2, MONDAY, 3), // Washington's Birthday
    lastMondayOfMay(year), // Memorial Day
    dateOf(year, 6, 19), // Juneteenth
    dateOf(year, 7, 4), // Independence Day
    nthWeekday(year, 9, MONDAY, 1), // Labor Day
    nthWeekday(year, 10, MONDAY, 2), // Columbus Day
    dateOf(year, 11, 11), // Veterans Day
    nthWeekday(year, 11, THURSDAY, 4), // Thanksgiving Day
    dateOf(year, 12, 25), // Christmas Day
  ];
}

/**
 * The weekdays within a year that do not count as leave because of a federal
 * holiday (FR-006). A holiday on a Saturday is observed on the Friday before,
 * and one on a Sunday on the Monday after.
 */
export function observedHolidayWeekdays(year: number): CalendarDate[] {
  const weekdays: CalendarDate[] = [];
  for (const holiday of federalHolidays(year)) {
    const weekday = dayOfWeek(holiday);
    if (weekday === SATURDAY) {
      // New Year's Day would be observed in the previous year.
      if (!holiday.endsWith("-01-01")) {
        weekdays.push(addDays(holiday, -1));
      }
    } else {
      weekdays.push(weekday === SUNDAY ? addDays(holiday, 1) : holiday);
    }
  }
  // When 31 December is a Friday, next year's New Year's Day is a Saturday.
  const lastDay = dateOf(year, 12, 31);
  if (dayOfWeek(lastDay) === FRIDAY) {
    weekdays.push(lastDay);
  }
  return weekdays;
}

/**
 * Counts the observed holiday weekdays from start to end. Only the first and
 * last year are listed, so a range of thousands of years is not slow (R6).
 */
export function countObservedHolidayWeekdays(
  startDate: CalendarDate,
  endDate: CalendarDate,
): number {
  const firstYear = Number(startDate.slice(0, 4));
  const lastYear = Number(endDate.slice(0, 4));
  const listed = (year: number) =>
    observedHolidayWeekdays(year).filter(
      (weekday) => weekday >= startDate && weekday <= endDate,
    ).length;

  if (firstYear === lastYear) {
    return listed(firstYear);
  }
  // Each full year between them has 11 observed weekdays, except that a
  // Saturday New Year's Day belongs to the year before. Within the range those
  // moves cancel out, which leaves only the two ends.
  const fullYears = lastYear - firstYear - 1;
  const startsOnSaturday = (year: number) =>
    dayOfWeek(dateOf(year, 1, 1)) === SATURDAY ? 1 : 0;
  const between =
    fullYears * HOLIDAYS_PER_YEAR +
    startsOnSaturday(lastYear) -
    startsOnSaturday(firstYear + 1);
  return listed(firstYear) + between + listed(lastYear);
}
