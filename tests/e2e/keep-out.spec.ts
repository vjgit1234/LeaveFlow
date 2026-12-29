import { expect, test, type Page } from "@playwright/test";
import {
  enterDates,
  fridayWithoutHolidays,
  ownRequest,
  shownDate,
  signInHeading,
  signOut,
  submitButton,
  submitRequest,
} from "./leave-request-helpers";
import {
  addPerson,
  chooseAccount,
  emailFor,
  goToGoogle,
  people,
  signInAs,
} from "./sign-in-helpers";

// Critical journey: Story 2.

// The development server compiles pages during these tests.
test.slow();

const PAGES = [
  "/",
  "/requests",
  "/requests/new",
  "/requests/some-id/edit",
  "/team-requests",
];

test("AS-2.1, FR-014: shows only the sign-in page to someone who is not signed in", async ({
  page,
}) => {
  for (const cookie of [null, "not-a-valid-code"]) {
    if (cookie) {
      await page.context().addCookies([
        {
          name: "leaveflow_session",
          value: cookie,
          url: "http://localhost:3100",
        },
      ]);
    }
    for (const path of PAGES) {
      // What the server sends holds nothing of the page.
      const reply = await page.request.get(path, { maxRedirects: 0 });
      expect(reply.status()).toBe(307);
      expect(reply.headers()["location"]).toBe(
        `/sign-in?${new URLSearchParams({ next: path })}`,
      );
      expect(await reply.text()).not.toContain("equests</");

      await page.goto(path);
      await expect(signInHeading(page)).toBeVisible();
      await expect(page.getByRole("navigation")).toHaveCount(0);
      await expect(
        page.getByRole("button", { name: "Ask about my balance" }),
      ).toHaveCount(0);
    }
  }
});

test("AS-2.2: refuses actions and questions that are sent without signing in", async ({
  page,
  playwright,
}, { retry }) => {
  const email = emailFor("hana", retry);
  addPerson(email, "Hana Fictional", "employee");
  const friday = fridayWithoutHolidays(5);
  const other = fridayWithoutHolidays(6);
  await page.goto("/requests/new");
  await signInAs(page, email, "Hana Fictional");
  await submitRequest(page, { type: "ANNUAL", start: friday, end: friday });

  // Catch what the browser sends for each action, without letting it through.
  const caught: {
    url: string;
    headers: Record<string, string>;
    data: Buffer;
  }[] = [];
  await page.route("**/requests**", async (route) => {
    const request = route.request();
    const data = request.postDataBuffer();
    if (request.method() !== "POST" || !data) {
      return route.fallback();
    }
    caught.push({ url: request.url(), headers: request.headers(), data });
    return route.abort();
  });
  const unknownOutcome = page.getByRole("alert").filter({
    hasText: "LeaveFlow did not answer.",
  });
  await page.goto("/requests/new");
  await page.getByLabel("Leave type").selectOption("SICK");
  await enterDates(page, other, other);
  await page.getByRole("radio", { name: "Full day" }).check();
  await submitButton(page).click();
  await expect(unknownOutcome).toBeVisible();

  await page.goto("/requests");
  await page.getByRole("button", { name: /^Withdraw / }).click();
  await page.getByRole("button", { name: "Yes, withdraw" }).click();
  await expect(unknownOutcome).toBeVisible();

  await page.goto("/requests");
  await page.getByRole("link", { name: /^Change / }).click();
  await page.getByLabel("Leave type").selectOption("UNPAID");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(unknownOutcome).toBeVisible();
  expect(caught).toHaveLength(3);

  // Send the same from a browser that is not signed in.
  const stranger = await playwright.request.newContext({
    baseURL: "http://localhost:3100",
  });
  for (const { url, headers, data } of caught) {
    const kept = Object.entries(headers).filter(
      ([name]) => name !== "cookie" && name !== "content-length",
    );
    const reply = await stranger.post(url, {
      headers: Object.fromEntries(kept),
      data,
    });
    expect(await reply.text()).toContain("NOT_SIGNED_IN");
  }
  const question = await stranger.post("/balance-questions", {
    data: {
      question: "What are my balances?",
      earlierQuestions: [],
      boxUserId: "employee-1",
    },
  });
  expect(await question.json()).toEqual({ kind: "NOT_SIGNED_IN" });
  await stranger.dispose();

  // Nothing was recorded or changed.
  await page.unroute("**/requests**");
  await page.goto("/requests");
  await expect(ownRequest(page, other)).toHaveCount(0);
  await expect(ownRequest(page, friday)).toContainText("Annual");
  await expect(ownRequest(page, friday)).toContainText("Pending");
});

test("AS-2.3, AS-2.4: explains why signing in did not work, and lets people try again", async ({
  page,
}, { retry }) => {
  const email = emailFor("ivo", retry);
  addPerson(email, "Ivo Fictional", "employee");
  const message = page.getByRole("alert").filter({ hasText: /\w/ });
  const noAccess =
    "This Google account has no access to LeaveFlow. Try another account, or ask your administrator.";
  await page.goto("/requests");

  // AS-2.3
  await chooseAccount(page, "stranger@example.com");
  await expect(message).toHaveText(noAccess);
  await expect(page.getByText("stranger@example.com")).toHaveCount(0);
  await goToGoogle(page);
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Not confirmed").check();
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(message).toHaveText(noAccess);

  // AS-2.4
  await goToGoogle(page);
  await page.getByRole("button", { name: "Cancel" }).click();
  await expect(message).toHaveText(
    "You were not signed in. You can try again.",
  );
  await goToGoogle(page);
  await page.getByRole("button", { name: "Problem" }).click();
  await expect(message).toHaveText(
    "Signing in did not work. Please try again.",
  );
  await expect(page.getByText("server_error")).toHaveCount(0);

  // Still not signed in. Then another account, and the page wanted at first.
  const reply = await page.request.get("/requests", { maxRedirects: 0 });
  expect(reply.status()).toBe(307);
  await signInAs(page, email, "Ivo Fictional");
  await expect(page).toHaveURL("/requests");
  await expect(page.getByText("Requests of Ivo Fictional")).toBeVisible();
});

test("AS-2.5, AS-2.6, AS-2.7: a change of the list works at the next action", async ({
  page,
  browser,
}, { retry }) => {
  const employee = emailFor("jana", retry);
  const employeeName = `Jana Fictional ${retry}`;
  const manager = emailFor("karl", retry);
  addPerson(employee, employeeName, "employee");
  addPerson(manager, "Karl Fictional", "manager");
  const friday = fridayWithoutHolidays(7);
  await page.goto("/requests/new");
  await signInAs(page, employee, employeeName);
  await submitRequest(page, { type: "ANNUAL", start: friday, end: friday });

  const context = await browser.newContext();
  const managerPage = await context.newPage();
  await managerPage.goto("/team-requests");
  await signInAs(managerPage, manager, "Karl Fictional");
  const seenBy = (someone: Page) =>
    someone
      .getByRole("list", { name: "Employees' requests" })
      .getByRole("listitem")
      .filter({ has: someone.getByRole("heading", { name: employeeName }) });
  await expect(seenBy(managerPage)).toContainText(shownDate(friday));

  // AS-2.5: following a link and doing something are both refused.
  const secondWindow = await page.context().newPage();
  await secondWindow.goto("/requests");
  await secondWindow.getByRole("button", { name: /^Withdraw / }).click();
  people("remove", "--email", employee);
  await secondWindow.getByRole("button", { name: "Yes, withdraw" }).click();
  await expect(
    secondWindow.getByText("You are not signed in any more."),
  ).toBeVisible();
  await secondWindow.getByRole("link", { name: "Sign in again" }).click();
  await expect(signInHeading(secondWindow)).toBeVisible();
  await page.getByRole("link", { name: "My requests" }).click();
  await expect(signInHeading(page)).toBeVisible();
  await chooseAccount(page, employee);
  await expect(
    page.getByText("This Google account has no access to LeaveFlow."),
  ).toBeVisible();

  // AS-2.7
  await managerPage.reload();
  await expect(seenBy(managerPage)).toContainText(shownDate(friday));
  await expect(seenBy(managerPage)).toContainText("Pending");

  // AS-2.6
  people("change", "--email", manager, "--role", "employee");
  await managerPage.reload();
  await expect(
    managerPage.getByText("Only the manager can see the employees' requests."),
  ).toBeVisible();
  await expect(managerPage.getByText(shownDate(friday))).toHaveCount(0);
  await expect(
    managerPage.getByRole("link", { name: "Employees' requests" }),
  ).toHaveCount(0);
  await signOut(managerPage);
  await context.close();
});

test("AS-2.6, FR-009: following a link shows the menu of the new role", async ({
  page,
}, { retry }) => {
  const email = emailFor("mira", retry);
  addPerson(email, "Mira Fictional", "manager");
  await page.goto("/");
  await signInAs(page, email, "Mira Fictional");
  const menu = page.getByRole("navigation", { name: "Main" });
  const managerLink = menu.getByRole("link", { name: "Employees' requests" });
  await expect(managerLink).toBeVisible();

  people("change", "--email", email, "--role", "employee");
  await menu.getByRole("link", { name: "My requests" }).click();
  await expect(page.getByText("Requests of Mira Fictional")).toBeVisible();
  await expect(managerLink).toHaveCount(0);

  // The link to the page that is open already works as well.
  people("change", "--email", email, "--role", "manager");
  await menu.getByRole("link", { name: "My requests" }).click();
  await expect(managerLink).toBeVisible();
});
