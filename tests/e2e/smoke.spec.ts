import { expect, test } from "@playwright/test";
import { signInHeading } from "./leave-request-helpers";

// Smoke test for the scaffold: the app starts and serves the sign-in page.
// Critical user journeys get their own specs once features are approved.
test("sign-in page loads", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle("Sign in – LeaveFlow");
  await expect(signInHeading(page)).toBeVisible();
});
