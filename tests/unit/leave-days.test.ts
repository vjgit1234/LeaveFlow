import { describe, expect, it } from "vitest";
import { countHalfDaysUsed, type DayPart } from "@/domain/leave/leave-days";

function daysUsed(
  startDate: string,
  endDate: string,
  dayPart: DayPart = "FULL",
): number {
  return countHalfDaysUsed({ startDate, endDate, dayPart }) / 2;
}

describe("countHalfDaysUsed", () => {
  it("AS-1.4: counts 3 days from a Friday to the next Tuesday", () => {
    expect(daysUsed("2027-01-08", "2027-01-12")).toBe(3);
  });

  it("AS-1.5: counts 4 days in a week with a holiday on a weekday", () => {
    // Labor Day is Monday 6 September 2027.
    expect(daysUsed("2027-09-06", "2027-09-10")).toBe(4);
  });

  it.each(["MORNING", "AFTERNOON"] as const)(
    "AS-1.6: counts 0.5 days for one %s",
    (dayPart) => {
      expect(daysUsed("2027-01-12", "2027-01-12", dayPart)).toBe(0.5);
    },
  );

  it("AS-1.7: leaves out the Monday on which 4 July 2027 is observed", () => {
    expect(daysUsed("2027-07-05", "2027-07-09")).toBe(4);
  });

  it("counts one full day", () => {
    expect(daysUsed("2027-01-12", "2027-01-12")).toBe(1);
  });

  it.each([
    ["a weekend", "2027-01-09", "2027-01-10"],
    ["a federal holiday", "2027-01-18", "2027-01-18"],
    ["an observed holiday", "2027-12-31", "2027-12-31"],
    ["a holiday and the weekend after it", "2027-01-01", "2027-01-03"],
    ["an end before the start", "2027-01-12", "2027-01-11"],
  ])("counts nothing for %s", (_name, startDate, endDate) => {
    expect(daysUsed(startDate, endDate)).toBe(0);
  });

  it("counts nothing for a half day on a holiday", () => {
    expect(daysUsed("2027-01-18", "2027-01-18", "MORNING")).toBe(0);
  });

  it("counts across a year end with an observed New Year's Day", () => {
    // Thu 30 Dec, (Fri 31 Dec observed, weekend), Mon 3 and Tue 4 Jan.
    expect(daysUsed("2027-12-30", "2028-01-04")).toBe(3);
  });

  it("counts 29 February", () => {
    expect(daysUsed("2028-02-28", "2028-03-01")).toBe(3);
  });

  it("counts a full year: 261 weekdays less 12 observed holidays", () => {
    expect(daysUsed("2027-01-01", "2027-12-31")).toBe(249);
  });

  it("gives a long range the same total as its separate years", () => {
    // 2027 to 2060 includes years whose New Year's Day is a Saturday.
    for (let first = 2027; first <= 2034; first++) {
      let total = 0;
      for (let year = first; year <= 2060; year++) {
        total += daysUsed(`${year}-01-01`, `${year}-12-31`);
        expect(daysUsed(`${first}-01-01`, `${year}-12-31`)).toBe(total);
      }
    }
  });

  it("handles a range that ends in the year 9999 quickly", () => {
    const started = performance.now();
    expect(daysUsed("2027-01-01", "9999-12-31")).toBeGreaterThan(1_000_000);
    expect(performance.now() - started).toBeLessThan(1_000);
  });
});
