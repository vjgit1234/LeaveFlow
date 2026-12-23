import { expect, test } from "@playwright/test";

// Smoke test for the scaffold: the app starts and serves the home page.
// Critical user journeys get their own specs once features are approved.
test("home page loads", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle("LeaveFlow");
  await expect(page.getByRole("heading", { name: "LeaveFlow" })).toBeVisible();
});
