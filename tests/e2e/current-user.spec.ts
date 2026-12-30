import { expect, test } from "@playwright/test";
import {
  actAs,
  confirmation,
  enterDates,
  fridayWithoutHolidays,
  ownRequest,
  submitButton,
} from "./leave-request-helpers";

// Another window can sign someone else in, so each page names the person that
// it belongs to. Only employee-1 records requests here, because later tests
// need the others to have none.

test("names the person a request is recorded for", async ({
  page,
}, testInfo) => {
  // The development server compiles pages during this test.
  test.slow();
  const friday = fridayWithoutHolidays(11 + testInfo.retry);
  await page.goto("/");
  await actAs(page, "employee-1");

  await page.getByRole("link", { name: "New request" }).click();
  await expect(page.getByText("Submitting as Avery Example")).toBeVisible();

  await page.getByLabel("Leave type").selectOption("UNPAID");
  await enterDates(page, friday, friday);
  await page.getByRole("radio", { name: "Full day" }).check();
  await submitButton(page).click();
  await expect(confirmation(page)).toBeVisible();
  await expect(page.getByText("Submitting as")).toHaveCount(0);

  await page.getByRole("link", { name: "My requests" }).click();
  await expect(page.getByText("Requests of Avery Example")).toBeVisible();
  await expect(ownRequest(page, friday)).toHaveCount(1);

  await ownRequest(page, friday).getByRole("link", { name: "Change" }).click();
  await expect(page.getByText("Changing as Avery Example")).toBeVisible();
});

test("names the new person in a second window after another person signs in", async ({
  page,
}) => {
  test.slow();
  await page.goto("/");
  await actAs(page, "employee-1");
  const secondWindow = await page.context().newPage();
  // This window does not hear that the first one signs out.
  await secondWindow.addInitScript(() => {
    Reflect.deleteProperty(window, "BroadcastChannel");
  });
  await secondWindow.goto("/");
  await expect(
    secondWindow.getByText("Signed in as Avery Example"),
  ).toBeVisible();

  await actAs(page, "employee-2");

  await secondWindow.getByRole("link", { name: "New request" }).click();
  await expect(
    secondWindow.getByText("Submitting as Blake Sample"),
  ).toBeVisible();

  // The name also appears when the list is empty.
  await secondWindow.getByRole("link", { name: "My requests" }).click();
  await expect(
    secondWindow.getByText("Requests of Blake Sample"),
  ).toBeVisible();
  await expect(
    secondWindow.getByText("You have no leave requests."),
  ).toBeVisible();
});
