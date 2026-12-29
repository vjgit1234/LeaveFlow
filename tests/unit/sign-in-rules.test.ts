import { describe, expect, it } from "vitest";
import {
  hasEnded,
  normalizeEmail,
  normalizeName,
  oldestRecordKept,
  pageToOpen,
  signInEnd,
} from "@/domain/sign-in/rules";

const NOON = new Date("2027-03-01T12:00:00.000Z");
const plus = (date: Date, ms: number) => new Date(date.getTime() + ms);

describe("end of a sign-in (AS-3.5, FR-008)", () => {
  it.each([
    [-1, false],
    [0, true],
    [1, true],
  ])("12 hours and %d ms after signing in: ended is %j", (ms, ended) => {
    const twelveHoursLater = new Date("2027-03-02T00:00:00.000Z");
    expect(hasEnded(signInEnd(NOON), plus(twelveHoursLater, ms))).toBe(ended);
  });
});

describe("age of an entry in the record (AS-2.9, FR-013)", () => {
  it("keeps entries for 90 days", () => {
    expect(oldestRecordKept(NOON)).toEqual(
      new Date("2026-12-01T12:00:00.000Z"),
    );
  });
});

describe("email address (FR-002)", () => {
  it("ignores capital letters and spaces around it", () => {
    expect(normalizeEmail("  Erin.Fictional@Example.COM ")).toBe(
      "erin.fictional@example.com",
    );
  });

  it.each([
    "",
    " ",
    "erin",
    "erin@",
    "@example.com",
    "erin@example",
    "erin fictional@example.com",
    "erin@example.com, max@example.com",
    "Erin <erin@example.com>",
    `${"a".repeat(243)}@example.com`,
  ])("refuses %j", (text) => {
    expect(normalizeEmail(text)).toBeNull();
  });

  it("accepts 254 characters", () => {
    expect(normalizeEmail(`${"a".repeat(242)}@example.com`)).toHaveLength(254);
  });
});

describe("name", () => {
  it("accepts 1 to 100 characters, not counting spaces around them", () => {
    expect(normalizeName(" Erin Fictional ")).toBe("Erin Fictional");
    expect(normalizeName("a".repeat(100))).toHaveLength(100);
    expect(normalizeName("a".repeat(101))).toBeNull();
    expect(normalizeName("  ")).toBeNull();
  });
});

describe("page to open after signing in (AS-1.6, R5)", () => {
  it.each([
    "/",
    "/requests",
    "/requests/new",
    "/requests/some-id/edit",
    "/requests?a=b&c=%2F",
  ])("allows %s", (path) => {
    expect(pageToOpen(path)).toBe(path);
  });

  it.each([
    undefined,
    null,
    5,
    ["/requests"],
    "",
    "requests",
    "https://example.com",
    "//example.com",
    "/\\example.com",
    "\\\\example.com",
    "/\t/example.com",
    "/\n/example.com",
    "/.//example.com",
    "/requests/..//example.com",
    "javascript:alert(1)",
    "/sign-in",
    "/sign-in?next=/requests",
    "/sign-in/google",
    "/requests/../sign-out",
    "/balance-questions",
    `/${"a".repeat(1_000)}`,
  ])("opens the home page instead of %j", (path) => {
    expect(pageToOpen(path)).toBe("/");
  });
});
