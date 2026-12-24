import { expect, test } from "@playwright/test";
import { addDays } from "@/domain/leave/calendar-date";
import {
  actAs,
  confirmation,
  enterDates,
  fridayWithoutHolidays,
  submitButton,
} from "./leave-request-helpers";

test("keeps the entries after a refusal, then records the corrected request", async ({
  page,
}, testInfo) => {
  // Weeks that no other test uses, and new ones for each retry.
  const friday = fridayWithoutHolidays(5 + testInfo.retry);
  await page.goto("/requests/new");
  await actAs(page, "employee-1");

  await page.getByLabel("Leave type").selectOption("UNPAID");
  await enterDates(page, friday, addDays(friday, -1));
  await page.getByLabel("Reason (optional)").fill("Fictional reason");
  await submitButton(page).click();

  // AS-2.3
  const problems = page
    .getByRole("alert")
    .filter({ hasText: "Your request was not submitted." });
  await expect(problems).toContainText(
    "The end date is before the start date.",
  );
  await expect(page.getByLabel("Leave type")).toHaveValue("UNPAID");
  await expect(page.getByLabel("Start date")).toHaveValue(friday);
  await expect(page.getByLabel("End date")).toHaveValue(addDays(friday, -1));
  await expect(page.getByLabel("Reason (optional)")).toHaveValue(
    "Fictional reason",
  );

  // AS-2.4
  await page.getByLabel("End date").fill(friday);
  await page.getByRole("radio", { name: "Full day" }).check();
  await submitButton(page).click();
  await expect(confirmation(page)).toContainText("Unpaid");
  await expect(confirmation(page)).toContainText("1 day");
  await expect(problems).toHaveCount(0);
});
