import { expect, test } from "@playwright/test";
import { addDays } from "@/domain/leave/calendar-date";
import {
  ask,
  askAndExpect,
  box,
  conversation,
  FREE_FRIDAY,
  openBox,
  questionField,
  startAsEmployee1,
  withdrawAll,
} from "./balance-question-helpers";
import {
  actAs,
  confirmation,
  enterDates,
  signInHeading,
  submitButton,
  submitRequest,
  untilReady,
} from "./leave-request-helpers";

// Critical journey: Story 1.

const ANNUAL = "How many annual leave days do I have left?";

// The development server compiles pages during these tests.
test.slow();

test("states the balance as requests come and go", async ({ page }) => {
  await startAsEmployee1(page);
  await openBox(page);

  // AS-1.1, AS-1.5, AS-1.6
  await askAndExpect(page, ANNUAL, "You have 15 Annual days left.");
  await askAndExpect(
    page,
    "how much sick time is left",
    "You have 10 Sick days left.",
  );
  await askAndExpect(
    page,
    "What are my balances?",
    "You have 15 Annual days, 10 Sick days and 10 Unpaid days left.",
  );

  // AS-1.2: two weeks of leave
  await submitRequest(page, {
    type: "ANNUAL",
    start: addDays(FREE_FRIDAY, -4),
    end: addDays(FREE_FRIDAY, 7),
  });
  await openBox(page);
  await askAndExpect(page, ANNUAL, "You have 5 Annual days left.");

  // AS-1.7
  await actAs(page, "employee-2");
  await openBox(page);
  await expect(box(page)).toContainText("Balance of Blake Sample");
  await askAndExpect(page, ANNUAL, "You have 15 Annual days left.");

  // AS-1.3
  await actAs(page, "employee-1");
  await withdrawAll(page);
  await openBox(page);
  await askAndExpect(page, ANNUAL, "You have 15 Annual days left.");

  // AS-1.4
  await page.goto("/requests/new");
  await page.getByLabel("Leave type").selectOption("ANNUAL");
  await enterDates(page, FREE_FRIDAY, FREE_FRIDAY);
  await page.getByRole("radio", { name: "Morning" }).check();
  await submitButton(page).click();
  await expect(confirmation(page)).toBeVisible();
  await openBox(page);
  await askAndExpect(page, ANNUAL, "You have 14.5 Annual days left.");

  await withdrawAll(page);
});

test("understands follow-ups, also on another page and after a new request", async ({
  page,
}) => {
  await startAsEmployee1(page);
  await openBox(page);
  await askAndExpect(page, ANNUAL, "You have 15 Annual days left.");

  // AS-1.8
  await askAndExpect(page, "And sick?", "You have 10 Sick days left.");

  // AS-1.12: following a link, also with the box closed in between
  await page.getByRole("button", { name: "Close questions" }).click();
  await expect(box(page)).toBeHidden();
  await page.getByRole("link", { name: "New request" }).click();
  await expect(page.getByText("Submitting as Avery Example")).toBeVisible();
  await openBox(page);
  await expect(conversation(page)).toContainText("You have 10 Sick days left.");
  await askAndExpect(page, "And now?", "You have 15 Annual days left.");

  // AS-1.9
  const secondWindow = await page.context().newPage();
  await submitRequest(secondWindow, {
    type: "ANNUAL",
    start: FREE_FRIDAY,
    end: FREE_FRIDAY,
  });
  await askAndExpect(page, "And now?", "You have 14 Annual days left.");
  await expect(conversation(page).locator(":scope > div")).toContainText([
    "You have 15 Annual days left.",
    "You have 10 Sick days left.",
    "You have 15 Annual days left.",
    "You have 14 Annual days left.",
  ]);

  await withdrawAll(secondWindow);
});

test("forgets the conversation when the page is left", async ({ page }) => {
  await page.goto("/");
  await actAs(page, "employee-1");
  await openBox(page);

  // AS-1.10
  await askAndExpect(page, ANNUAL, "Annual days left.");
  await page.reload();
  await openBox(page);
  await expect(conversation(page)).toBeEmpty();

  await askAndExpect(page, ANNUAL, "Annual days left.");
  await page.goto("about:blank");
  await page.goBack();
  await openBox(page);
  await expect(conversation(page)).toBeEmpty();

  // Playwright switches off restoring a page from memory, so announce it.
  await askAndExpect(page, ANNUAL, "Annual days left.");
  await questionField(page).fill("Half-typed");
  await page.evaluate(() =>
    window.dispatchEvent(
      new PageTransitionEvent("pageshow", { persisted: true }),
    ),
  );
  // The page is loaded again, to check the sign-in (005, R6).
  await expect(box(page)).toHaveCount(0);
  await untilReady(page);
  await openBox(page);
  await expect(conversation(page)).toBeEmpty();
  await expect(questionField(page)).toHaveValue("");
});

test("never shows an answer to another person", async ({ page }) => {
  await page.addInitScript(() => {
    Reflect.deleteProperty(window, "BroadcastChannel");
  });
  await page.goto("/");
  await actAs(page, "employee-1");
  await openBox(page);
  await askAndExpect(page, ANNUAL, "Annual days left.");

  // AS-1.11
  await actAs(page, "employee-2");
  await openBox(page);
  await expect(box(page)).toContainText("Balance of Blake Sample");
  await expect(conversation(page)).toBeEmpty();

  // Switching while an answer is on its way.
  await ask(page, "Answer slowly: annual days?");
  await expect(
    box(page).getByRole("button", { name: "Answering…" }),
  ).toBeDisabled();
  await actAs(page, "employee-3");
  await openBox(page);
  await expect(box(page)).toContainText("Balance of Casey Placeholder");
  // Longer than the answer takes.
  await page.waitForTimeout(3_000);
  await expect(conversation(page)).toBeEmpty();
  await askAndExpect(page, ANNUAL, "You have 15 Annual days left.");

  // Switching in another window, which this window does not hear about.
  const secondWindow = await page.context().newPage();
  await secondWindow.goto("/");
  await actAs(secondWindow, "employee-2");
  await ask(page, ANNUAL);
  await expect(box(page)).toContainText(
    "Another person signed in in another window. Reload the page to continue.",
  );
  await expect(box(page)).not.toContainText("Annual days left");
  await expect(questionField(page)).toHaveCount(0);
  await page.reload();
  await openBox(page);
  await expect(box(page)).toContainText("Balance of Blake Sample");
});

test("is on every page, with the notice and the person's name", async ({
  page,
}) => {
  // FR-002
  await page.goto("/");
  await expect(signInHeading(page)).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Ask about my balance" }),
  ).toHaveCount(0);
  await expect(questionField(page)).toHaveCount(0);

  // FR-001, FR-007, FR-010
  await actAs(page, "manager-1");
  for (const path of ["/", "/requests", "/requests/new", "/team-requests"]) {
    await page.goto(path);
    await expect(questionField(page)).toBeHidden();
    await openBox(page);
    await expect(questionField(page)).toBeVisible();
    await expect(box(page)).toContainText("Balance of Morgan Specimen");
    await expect(box(page)).toContainText(
      "The text of your questions is sent to an outside AI service. Do not enter personal or medical details.",
    );
  }
});

test("says so when LeaveFlow cannot be reached, and can be asked again", async ({
  page,
}) => {
  await page.goto("/");
  await actAs(page, "employee-1");
  await openBox(page);

  const problem = "could not be answered because of a system problem";
  const address = "**/balance-questions";
  await page.route(address, (route) => route.abort());
  await askAndExpect(page, ANNUAL, problem);
  await page.unroute(address);
  await page.route(address, (route) =>
    route.fulfill({ status: 500, body: "Fictional internal detail" }),
  );
  await askAndExpect(page, ANNUAL, problem);
  await page.unroute(address);
  await expect(conversation(page)).not.toContainText("Fictional");
  await expect(conversation(page)).not.toContainText(/\d/);

  await askAndExpect(page, ANNUAL, "Annual days left.");
});
