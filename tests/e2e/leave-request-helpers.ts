import { expect, type Page } from "@playwright/test";
import {
  addDays,
  dayOfWeek,
  todayInUsEastern,
} from "@/domain/leave/calendar-date";
import { observedHolidayWeekdays } from "@/domain/leave/federal-holidays";

export const today = () => todayInUsEastern(new Date());

function holidaysBetween(startDate: string, endDate: string): number {
  const year = Number(startDate.slice(0, 4));
  return [
    ...observedHolidayWeekdays(year),
    ...observedHolidayWeekdays(year + 1),
  ].filter((date) => date >= startDate && date <= endDate).length;
}

/** Mondays from next week on whose Monday to Sunday have this many holidays. */
function* mondays(holidays: number): Generator<string> {
  let monday = addDays(today(), 8 - (dayOfWeek(today()) || 7));
  for (;;) {
    if (holidaysBetween(monday, addDays(monday, 6)) === holidays) {
      yield monday;
    }
    monday = addDays(monday, 7);
  }
}

/** The Monday of the first coming week with one holiday on a weekday. */
export function holidayWeek(): string {
  return mondays(1).next().value as string;
}

/**
 * The Friday of two neighbouring weeks without holidays. Each number gives
 * different weeks, so that tests and retries do not overlap.
 */
export function fridayWithoutHolidays(number: number): string {
  let previous = "";
  let found = 0;
  for (const monday of mondays(0)) {
    if (previous && addDays(previous, 7) === monday) {
      if (found++ === number) {
        return addDays(previous, 4);
      }
      previous = "";
    } else {
      previous = monday;
    }
  }
  throw new Error("Unreachable");
}

const STAND_IN_USERS: Record<string, string> = {
  "employee-1": "Avery Example",
  "employee-2": "Blake Sample",
  "employee-3": "Casey Placeholder",
  "manager-1": "Morgan Specimen",
};

export const signInHeading = (page: Page) =>
  page.getByRole("heading", { name: "Sign in to LeaveFlow" });

export const signOutButton = (page: Page) =>
  page.getByRole("button", { name: "Sign out" });

/** Signs out, if someone is signed in, and waits for the sign-in page. */
export async function signOut(page: Page) {
  await expect(signInHeading(page).or(signOutButton(page))).toBeVisible();
  if (await signOutButton(page).isVisible()) {
    await signOutButton(page).click();
  }
  await expect(signInHeading(page)).toBeVisible();
}

/** Waits until a newly loaded page reacts to typing and clicking. */
export async function untilReady(page: Page) {
  await expect(page.getByText("Loading…")).toHaveCount(0);
  await page.waitForFunction(() =>
    [...document.querySelectorAll("button, input, select")].every((element) =>
      Object.keys(element).some((key) => key.startsWith("__react")),
    ),
  );
}

/** Signs in as a stand-in user, and opens the same page as before. */
export async function actAs(page: Page, userId: string) {
  await expect(signInHeading(page).or(signOutButton(page))).toBeVisible();
  if (await signOutButton(page).isVisible()) {
    const { pathname } = new URL(page.url());
    await signOut(page);
    await page.goto(`/sign-in?${new URLSearchParams({ next: pathname })}`);
  }
  const name = STAND_IN_USERS[userId];
  await page.getByRole("button", { name }).click();
  await expect(page.getByText(`Signed in as ${name}`)).toBeVisible();
  await untilReady(page);
}

export async function enterDates(page: Page, start: string, end: string) {
  await page.getByLabel("Start date").fill(start);
  await page.getByLabel("End date").fill(end);
}

export const submitButton = (page: Page) =>
  page.getByRole("button", { name: "Submit request" });

export const confirmation = (page: Page) =>
  page.getByRole("status").filter({ hasText: "Your request was submitted." });

/** The date as the application shows it, such as "Mon, Jan 4, 2027". */
export function shownDate(date: string): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", {
    timeZone: "UTC",
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

/** Submits a valid full-day request and waits until it is confirmed. */
export async function submitRequest(
  page: Page,
  details: { type: string; start: string; end: string; reason?: string },
) {
  await page.goto("/requests/new");
  await page.getByLabel("Leave type").selectOption(details.type);
  await enterDates(page, details.start, details.end);
  if (details.start === details.end) {
    await page.getByRole("radio", { name: "Full day" }).check();
  }
  await page.getByLabel("Reason (optional)").fill(details.reason ?? "");
  await submitButton(page).click();
  await expect(confirmation(page)).toBeVisible();
}

/** The person's own request that starts on this date. */
export const ownRequest = (page: Page, start: string) =>
  page
    .getByRole("list", { name: "My requests" })
    .getByRole("listitem")
    .filter({ hasText: shownDate(start) });
