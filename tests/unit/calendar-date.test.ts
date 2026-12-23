import { describe, expect, it } from "vitest";
import {
  addDays,
  dayOfWeek,
  isCalendarDate,
  sameDateNextYear,
  todayInUsEastern,
} from "@/domain/leave/calendar-date";

describe("isCalendarDate", () => {
  it.each(["2027-01-01", "2028-02-29", "9999-12-31"])("accepts %s", (text) => {
    expect(isCalendarDate(text)).toBe(true);
  });

  it.each([
    "",
    "2027-02-29",
    "2027-04-31",
    "2027-13-01",
    "2027-00-10",
    "2027-1-1",
    "01/02/2027",
    "2027-01-01T00:00:00Z",
    " 2027-01-01",
  ])("rejects %j", (text) => {
    expect(isCalendarDate(text)).toBe(false);
  });
});

describe("addDays", () => {
  it.each([
    ["2027-01-31", 1, "2027-02-01"],
    ["2027-12-31", 1, "2028-01-01"],
    ["2028-02-28", 1, "2028-02-29"],
    ["2027-02-28", 1, "2027-03-01"],
    ["2028-01-01", -1, "2027-12-31"],
    // Daylight saving starts on 14 March and ends on 7 November 2027.
    ["2027-03-13", 2, "2027-03-15"],
    ["2027-11-06", 2, "2027-11-08"],
  ])("%s plus %i days is %s", (date, days, expected) => {
    expect(addDays(date, days)).toBe(expected);
  });
});

describe("dayOfWeek", () => {
  it("counts from Sunday", () => {
    expect(dayOfWeek("2027-07-04")).toBe(0);
    expect(dayOfWeek("2028-01-01")).toBe(6);
  });
});

describe("sameDateNextYear", () => {
  it("keeps the month and day", () => {
    expect(sameDateNextYear("2026-12-23")).toBe("2027-12-23");
  });

  it("uses 28 February for 29 February", () => {
    expect(sameDateNextYear("2028-02-29")).toBe("2029-02-28");
  });
});

describe("todayInUsEastern", () => {
  it.each([
    // Standard time: midnight is 05:00 UTC.
    ["2026-12-24T04:59:59Z", "2026-12-23"],
    ["2026-12-24T05:00:00Z", "2026-12-24"],
    // Daylight saving time: midnight is 04:00 UTC.
    ["2027-07-01T03:59:59Z", "2027-06-30"],
    ["2027-07-01T04:00:00Z", "2027-07-01"],
    // The days on which daylight saving starts and ends.
    ["2027-03-14T04:59:59Z", "2027-03-13"],
    ["2027-03-15T04:00:00Z", "2027-03-15"],
    ["2027-11-07T04:00:00Z", "2027-11-07"],
    ["2027-11-08T04:59:59Z", "2027-11-07"],
  ])("at %s it is %s", (now, expected) => {
    expect(todayInUsEastern(new Date(now))).toBe(expected);
  });
});
