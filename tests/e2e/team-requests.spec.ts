import { expect, test } from "@playwright/test";
import {
  actAs,
  fridayWithoutHolidays,
  shownDate,
  submitRequest,
} from "./leave-request-helpers";

test("shows the manager employees' requests without reasons", async ({
  page,
}, testInfo) => {
  // Weeks that no other test uses for these people, and new ones on a retry.
  const friday = fridayWithoutHolidays(8 + testInfo.retry);
  const reason = "Fictional private words";
  await page.goto("/requests/new");
  await actAs(page, "employee-2");
  await submitRequest(page, {
    type: "ANNUAL",
    start: friday,
    end: friday,
    reason,
  });
  await actAs(page, "employee-3");
  await submitRequest(page, { type: "SICK", start: friday, end: friday });

  // AS-5.4
  await page.goto("/team-requests");
  const refusal = page.getByText(
    "Only the manager can see the employees' requests.",
  );
  await expect(refusal).toBeVisible();
  await expect(page.getByText("Blake Sample", { exact: true })).toHaveCount(0);

  // AS-5.1
  await actAs(page, "manager-1");
  const requests = page
    .getByRole("list", { name: "Employees' requests" })
    .getByRole("listitem")
    .filter({ hasText: shownDate(friday) });
  await expect(requests).toHaveCount(2);
  await expect(refusal).toHaveCount(0);
  const first = requests.filter({ hasText: "Blake Sample" });
  await expect(first).toContainText("Annual");
  await expect(first).toContainText("1 day");
  await expect(first).toContainText("Pending");
  await expect(requests.filter({ hasText: "Casey Placeholder" })).toContainText(
    "Sick",
  );

  // AS-5.2: neither in what the server sends nor in the page.
  const response = await page.request.get("/team-requests");
  const source = await response.text();
  expect(source).toContain(shownDate(friday));
  expect(source).not.toContain(reason);
  await page.goto("/team-requests");
  await expect(requests).toHaveCount(2);
  expect(await page.content()).not.toContain(reason);

  // Read-only: no actions on any request.
  const main = page.getByRole("main");
  await expect(main.getByRole("button")).toHaveCount(0);
  await expect(main.getByRole("link")).toHaveCount(0);
});
