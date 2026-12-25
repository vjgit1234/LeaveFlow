import { expect, test } from "@playwright/test";
import { addDays } from "@/domain/leave/calendar-date";
import {
  actAs,
  confirmation,
  enterDates,
  fridayWithoutHolidays,
  holidayWeek,
  ownRequest,
  shownDate,
  submitButton,
  submitRequest,
  today,
} from "./leave-request-helpers";

// Critical journey: Story 1. A retry uses another employee, because earlier
// attempts may already have recorded requests.
const employee = (retry: number) => `employee-${retry + 1}`;

test("shows the days used before submitting", async ({ page }) => {
  await page.goto("/requests/new");
  await expect(page.getByText("Then you can submit a request.")).toBeVisible();
  await expect(submitButton(page)).toHaveCount(0);

  await actAs(page, "employee-1");
  await expect(
    page.getByText("Please do not enter medical details."),
  ).toBeVisible();
  const daysUsed = page.getByText("Days used:");
  const halfDayChoice = page.getByRole("radio", { name: "Morning" });

  // AS-1.4
  const friday = fridayWithoutHolidays(0);
  await enterDates(page, friday, addDays(friday, 4));
  await expect(daysUsed).toContainText("Days used: 3 days");
  // AS-1.10
  await expect(halfDayChoice).toHaveCount(0);

  // AS-1.5
  const monday = holidayWeek();
  await enterDates(page, monday, addDays(monday, 4));
  await expect(daysUsed).toContainText("Days used: 4 days");

  // AS-1.7
  await enterDates(page, "2027-07-05", "2027-07-09");
  await expect(daysUsed).toContainText("Days used: 4 days");

  // AS-1.6
  await enterDates(page, friday, friday);
  await halfDayChoice.check();
  await expect(daysUsed).toContainText("Days used: 0.5 days");
  await page.getByRole("radio", { name: "Afternoon" }).check();
  await expect(daysUsed).toContainText("Days used: 0.5 days");

  // A half day becomes full days when more dates are chosen.
  await enterDates(page, friday, addDays(friday, 3));
  await expect(halfDayChoice).toHaveCount(0);
  await expect(daysUsed).toContainText("Days used: 2 days");
});

test("submits requests and confirms them", async ({ page }, testInfo) => {
  const user = employee(testInfo.retry);
  await page.goto("/requests/new");
  await actAs(page, user);

  // AS-1.8, AS-1.9: Sick leave from 7 days ago, without a reason. This first
  // submission also lets the development server compile everything.
  const sickStart = addDays(today(), -7);
  await page.getByLabel("Leave type").selectOption("SICK");
  await enterDates(page, sickStart, addDays(sickStart, 6));
  await submitButton(page).click();
  await expect(confirmation(page)).toContainText("Sick");
  await expect(confirmation(page)).toContainText("Pending");

  // AS-1.1, AS-1.2
  await page.getByRole("button", { name: "Submit another request" }).click();
  const friday = fridayWithoutHolidays(0);
  const tuesday = addDays(friday, 4);
  await page.getByLabel("Leave type").selectOption("ANNUAL");
  await enterDates(page, friday, tuesday);
  await page.getByLabel("Reason (optional)").fill("Fictional family visit");
  const started = Date.now();
  await submitButton(page).click();
  await expect(confirmation(page)).toBeVisible();
  expect(Date.now() - started).toBeLessThan(2_000); // SC-004
  await expect(confirmation(page)).toContainText("Annual");
  await expect(confirmation(page)).toContainText(
    `${shownDate(friday)} to ${shownDate(tuesday)}`,
  );
  await expect(confirmation(page)).toContainText("3 days");
  await expect(confirmation(page)).toContainText("Pending");

  // A new visit starts with an empty form, not the old confirmation.
  await page.getByRole("link", { name: "LeaveFlow" }).click();
  await expect(page.getByRole("heading", { name: "LeaveFlow" })).toBeVisible();
  await page.getByRole("link", { name: "New request" }).click();
  await expect(submitButton(page)).toBeVisible();
  await expect(confirmation(page)).toHaveCount(0);
  await expect(page.getByLabel("Start date")).toHaveValue("");

  // The menu link also leaves a confirmation on the same page, but does not
  // discard entries.
  const managerDate = fridayWithoutHolidays(2 + testInfo.retry);
  await actAs(page, "manager-1");
  await submitRequest(page, {
    type: "ANNUAL",
    start: managerDate,
    end: managerDate,
  });
  await page.getByRole("link", { name: "New request" }).click();
  await expect(confirmation(page)).toHaveCount(0);
  await expect(page.getByLabel("Start date")).toHaveValue("");
  await page.getByLabel("Start date").fill(managerDate);
  await page.getByRole("link", { name: "New request" }).click();
  await expect(page.getByLabel("Start date")).toHaveValue(managerDate);

  // AS-1.3: each request appears only for the person who submitted it.
  await page.goto("/requests");
  await expect(ownRequest(page, managerDate)).toHaveCount(1);
  await expect(ownRequest(page, friday)).toHaveCount(0);
  await actAs(page, user);
  await expect(ownRequest(page, friday)).toHaveCount(1);
  await expect(ownRequest(page, friday)).toContainText("Pending");
  await expect(ownRequest(page, sickStart)).toHaveCount(1);
  await expect(ownRequest(page, managerDate)).toHaveCount(0);
});
