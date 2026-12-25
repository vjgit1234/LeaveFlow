import { expect, test } from "@playwright/test";
import { addDays } from "@/domain/leave/calendar-date";
import {
  actAs,
  fridayWithoutHolidays,
  ownRequest,
  shownDate,
  submitRequest,
} from "./leave-request-helpers";

test("shows an empty list, then a submitted request", async ({
  page,
}, testInfo) => {
  // People for whom no test that runs before this one records requests.
  const user = ["manager-1", "employee-3", "employee-2"][testInfo.retry];
  await page.goto("/requests");
  await expect(page.getByText("Then you can see your requests.")).toBeVisible();

  // AS-3.3
  await actAs(page, user);
  await expect(page.getByText("You have no leave requests.")).toBeVisible();

  // AS-3.1
  const friday = fridayWithoutHolidays(1);
  const monday = addDays(friday, 3);
  await submitRequest(page, {
    type: "UNPAID",
    start: friday,
    end: monday,
    reason: "Fictional reason",
  });
  await page.getByRole("link", { name: "My requests" }).click();
  const request = ownRequest(page, friday);
  await expect(request).toHaveCount(1);
  await expect(request).toContainText("Unpaid");
  await expect(request).toContainText(
    `${shownDate(friday)} to ${shownDate(monday)}`,
  );
  await expect(request).toContainText("2 days");
  await expect(request).toContainText("Pending");
  await expect(request).toContainText("Fictional reason");
});
