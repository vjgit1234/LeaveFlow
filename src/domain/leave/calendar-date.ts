/** A date without a time or time zone, written as YYYY-MM-DD. */
export type CalendarDate = string;

const MS_PER_DAY = 24 * 60 * 60 * 1000;

const usEasternDate = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/New_York",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** Days since 1970-01-01. Calculated in UTC, so daylight saving has no effect. */
export function toDayNumber(date: CalendarDate): number {
  return Date.parse(`${date}T00:00:00Z`) / MS_PER_DAY;
}

function fromDayNumber(dayNumber: number): CalendarDate {
  return new Date(dayNumber * MS_PER_DAY).toISOString().slice(0, 10);
}

/** True for a date that exists, such as 2028-02-29 but not 2027-02-29. */
export function isCalendarDate(text: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) {
    return false;
  }
  const dayNumber = toDayNumber(text);
  return !Number.isNaN(dayNumber) && fromDayNumber(dayNumber) === text;
}

export function addDays(date: CalendarDate, days: number): CalendarDate {
  return fromDayNumber(toDayNumber(date) + days);
}

/** 0 = Sunday, 6 = Saturday. */
export function dayOfWeek(date: CalendarDate): number {
  return new Date(`${date}T00:00:00Z`).getUTCDay();
}

/** The same date next year; 28 February when the date is 29 February. */
export function sameDateNextYear(date: CalendarDate): CalendarDate {
  const nextYear = String(Number(date.slice(0, 4)) + 1).padStart(4, "0");
  const candidate = nextYear + date.slice(4);
  return isCalendarDate(candidate) ? candidate : `${nextYear}-02-28`;
}

/** The current date in US Eastern time (FR-005). */
export function todayInUsEastern(now: Date): CalendarDate {
  const parts = usEasternDate.formatToParts(now);
  const part = (type: string) =>
    parts.find((candidate) => candidate.type === type)?.value;
  return `${part("year")}-${part("month")}-${part("day")}`;
}
