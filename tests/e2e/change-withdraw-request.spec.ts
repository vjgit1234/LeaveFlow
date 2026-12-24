import { expect, test } from "@playwright/test";
import { addDays } from "@/domain/leave/calendar-date";
import {
  actAs,
  fridayWithoutHolidays,
  ownRequest,
  shownDate,
  submitRequest,
} from "./leave-request-helpers";

test("changes and withdraws a request", async ({ page }, testInfo) => {
  // Runs first, while the development server still compiles each page.
  test.slow();
  // Weeks that no other test uses for this person, and new ones on a retry.
  const friday = fridayWithoutHolidays(1 + testInfo.retry);
  const monday = addDays(friday, 3);
  const tuesday = addDays(friday, 4);
  await page.goto("/requests/new");
  await actAs(page, "employee-1");
  await submitRequest(page, { type: "ANNUAL", start: friday, end: friday });

  const request = ownRequest(page, friday);
  await page.goto("/requests");
  await request.getByRole("link", { name: "Change" }).click();
  await expect(page.getByLabel("Start date")).toHaveValue(friday);
  await expect(page.getByLabel("Leave type")).toHaveValue("ANNUAL");
  await expect(page.getByRole("radio", { name: "Full day" })).toBeChecked();
  const editUrl = page.url();

  // The same version in a second window.
  const secondWindow = await page.context().newPage();
  await secondWindow.goto(editUrl);
  await expect(secondWindow.getByLabel("End date")).toHaveValue(friday);

  // AS-4.1
  await page.getByLabel("Leave type").selectOption("UNPAID");
  await page.getByLabel("End date").fill(monday);
  await page.getByRole("button", { name: "Save changes" }).click();
  const saved = page
    .getByRole("status")
    .filter({ hasText: "Your change was saved." });
  await expect(saved).toContainText("Unpaid");
  await expect(saved).toContainText("2 days");
  await expect(saved).toContainText("Pending");

  // AS-4.11
  await secondWindow.getByLabel("End date").fill(tuesday);
  await secondWindow.getByRole("button", { name: "Save changes" }).click();
  await expect(
    secondWindow.getByText("This request has changed since you opened it."),
  ).toBeVisible();
  await secondWindow.reload();
  await expect(secondWindow.getByLabel("End date")).toHaveValue(monday);
  await expect(secondWindow.getByLabel("Leave type")).toHaveValue("UNPAID");
  await secondWindow.close();

  await page.getByRole("link", { name: "Back to my requests" }).click();
  await expect(request).toHaveCount(1);
  await expect(request).toContainText(
    `${shownDate(friday)} to ${shownDate(monday)}`,
  );

  // AS-4.4
  const withdraw = request.getByRole("button", { name: /^Withdraw / });
  await withdraw.click();
  await request.getByRole("button", { name: "No, keep it" }).click();
  await page.reload();
  await expect(request).toContainText("Pending");

  // AS-4.3, AS-4.7
  await withdraw.click();
  await request.getByRole("button", { name: "Yes, withdraw" }).click();
  await expect(request).toContainText("Withdrawn");
  await expect(request.getByRole("link")).toHaveCount(0);
  await expect(request.getByRole("button")).toHaveCount(0);

  await page.goto(editUrl);
  await expect(
    page.getByText(
      "This request was withdrawn, so it can no longer be changed.",
    ),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "Save changes" })).toHaveCount(
    0,
  );
});
