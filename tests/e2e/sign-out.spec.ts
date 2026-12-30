import { DatabaseSync } from "node:sqlite";
import { expect, test, type Page } from "@playwright/test";
import {
  askAndExpect,
  box,
  conversation,
  openBox,
} from "./balance-question-helpers";
import {
  confirmation,
  enterDates,
  fridayWithoutHolidays,
  shownDate,
  signInHeading,
  signOut,
  submitButton,
  submitRequest,
} from "./leave-request-helpers";
import { addPerson, databaseUrl, emailFor, signInAs } from "./sign-in-helpers";

// The development server compiles pages during these tests.
test.slow();

const QUESTION = "How many annual leave days do I have left?";
const friday = fridayWithoutHolidays(9);

/** Nothing of the person is in the page, not even hidden. */
async function expectNothingOf(page: Page, name: string) {
  await expect(signInHeading(page)).toBeVisible();
  const content = await page.content();
  expect(content).not.toContain(name);
  expect(content).not.toContain(shownDate(friday));
  expect(content).not.toContain("Annual days left");
}

/** Keeps this window from hearing that someone signed out elsewhere. */
const makeDeaf = (page: Page) =>
  page.addInitScript(() => {
    Reflect.deleteProperty(window, "BroadcastChannel");
  });

test("AS-3.1, AS-3.2, SC-004: shows nothing after signing out, also with Back", async ({
  page,
}, { retry }) => {
  const email = emailFor("lena", retry);
  addPerson(email, "Lena Fictional", "employee");
  await page.goto("/requests/new");
  await signInAs(page, email, "Lena Fictional");
  await submitRequest(page, { type: "ANNUAL", start: friday, end: friday });
  await openBox(page);
  await askAndExpect(page, QUESTION, "You have 14 Annual days left.");
  // Following links keeps earlier pages in the browser's memory.
  await page.getByRole("link", { name: "My requests" }).click();
  await expect(page).toHaveURL("/requests");
  await expect(page.getByRole("list", { name: "My requests" })).toContainText(
    shownDate(friday),
  );
  await page.getByRole("link", { name: "LeaveFlow", exact: true }).click();
  await expect(page).toHaveURL("/");
  await expect(page.getByRole("heading", { name: "LeaveFlow" })).toBeVisible();

  await signOut(page);
  await expect(page.getByRole("status")).toContainText(
    "On a shared computer, sign out of your Google account as well.",
  );
  await expectNothingOf(page, "Lena Fictional");
  for (let step = 0; step < 3; step++) {
    await page.goBack();
    await expectNothingOf(page, "Lena Fictional");
  }
});

test("AS-3.2: checks a page again that the browser restores", async ({ page }, {
  retry,
}) => {
  const email = emailFor("milo", retry);
  addPerson(email, "Milo Fictional", "employee");
  await makeDeaf(page);
  await page.goto("/requests");
  await signInAs(page, email, "Milo Fictional");
  const secondWindow = await page.context().newPage();
  await secondWindow.goto("/");
  await signOut(secondWindow);

  // Playwright switches off restoring a page from memory, so announce it.
  await expect(page.getByText("Requests of Milo Fictional")).toBeVisible();
  await page.evaluate(() => {
    window.dispatchEvent(
      new PageTransitionEvent("pageshow", { persisted: true }),
    );
  });
  await expectNothingOf(page, "Milo Fictional");
});

test("AS-3.3: signing out reaches the other windows", async ({ page }, {
  retry,
}) => {
  const email = emailFor("nora", retry);
  addPerson(email, "Nora Fictional", "employee");
  await page.goto("/requests/new");
  await signInAs(page, email, "Nora Fictional");
  await submitRequest(page, { type: "SICK", start: friday, end: friday });

  const told = await page.context().newPage();
  await told.goto("/requests");
  await openBox(told);
  await askAndExpect(told, QUESTION, "Annual days left.");
  const deaf = await page.context().newPage();
  await makeDeaf(deaf);
  await deaf.goto("/requests");
  await deaf.getByRole("button", { name: /^Withdraw / }).click();
  await openBox(deaf);

  await signOut(page);
  await expectNothingOf(told, "Nora Fictional");

  // A window that was not told refuses, and leads to the sign-in page.
  await box(deaf).getByLabel("Your question").fill(QUESTION);
  await box(deaf).getByRole("button", { name: "Ask" }).click();
  await expect(box(deaf)).toContainText("You are not signed in any more.");
  await expect(conversation(deaf)).toHaveCount(0);
  await deaf.getByRole("button", { name: "Yes, withdraw" }).click();
  await expect(
    deaf.getByRole("alert").filter({ hasText: "was not withdrawn" }),
  ).toContainText("You are not signed in any more.");
  // Following a link does not leave the old page in memory either.
  await deaf.getByRole("link", { name: "LeaveFlow", exact: true }).click();
  await expect(deaf.getByRole("navigation")).toHaveCount(0);
  await expectNothingOf(deaf, "Nora Fictional");

  await signInAs(page, email, "Nora Fictional");
  await page.goto("/requests");
  await expect(
    page.getByRole("list", { name: "My requests" }).getByText("Pending"),
  ).toBeVisible();
});

test("AS-3.4: an old window does nothing for the next person", async ({
  page,
}, { retry }) => {
  const first = emailFor("olga", retry);
  const second = emailFor("pavel", retry);
  addPerson(first, "Olga Fictional", "employee");
  addPerson(second, "Pavel Fictional", "employee");
  await page.goto("/");
  await signInAs(page, first, "Olga Fictional");
  const old = await page.context().newPage();
  await makeDeaf(old);
  await old.goto("/requests/new");
  await old.getByLabel("Leave type").selectOption("ANNUAL");
  await enterDates(old, friday, friday);
  await old.getByRole("radio", { name: "Full day" }).check();

  await signOut(page);
  await signInAs(page, second, "Pavel Fictional");
  await submitButton(old).click();
  await expect(
    old.getByText("Another person signed in in another window."),
  ).toBeVisible();
  await expect(confirmation(old)).toHaveCount(0);

  await page.goto("/requests");
  await expect(page.getByText("You have no leave requests.")).toBeVisible();
  await signOut(page);
  await signInAs(page, first, "Olga Fictional");
  await page.goto("/requests");
  await expect(page.getByText("You have no leave requests.")).toBeVisible();
});

test("FR-007, FR-008: signing in reaches the windows of the person before", async ({
  page,
}, { retry }) => {
  const first = emailFor("sven", retry);
  const second = emailFor("tara", retry);
  addPerson(first, "Sven Fictional", "employee");
  addPerson(second, "Tara Fictional", "employee");
  // Both windows show the sign-in page before anyone signs in.
  await page.goto("/requests");
  const other = await page.context().newPage();
  await other.goto("/requests");
  await signInAs(page, first, "Sven Fictional");
  await expect(page.getByText("Requests of Sven Fictional")).toBeVisible();
  await openBox(page);
  await askAndExpect(page, QUESTION, "You have 15 Annual days left.");

  await signInAs(other, second, "Tara Fictional");
  await expect(page.getByText("Signed in as Tara Fictional")).toBeVisible();
  await expect(page.getByText("Requests of Tara Fictional")).toBeVisible();
  expect(await page.content()).not.toContain("Sven Fictional");
  await openBox(page);
  await expect(box(page)).not.toContainText("Annual days left.");

  // The sign-in that was replaced has ended on the server as well.
  const database = new DatabaseSync(databaseUrl().replace("file:", ""));
  const sessionsOf = (email: string) =>
    database.prepare('SELECT * FROM "Session" WHERE "email" = ?').all(email);
  expect(sessionsOf(first)).toHaveLength(0);
  expect(sessionsOf(second)).toHaveLength(1);
  database.close();
});

test("AS-3.5: does nothing after the sign-in has ended by itself", async ({
  page,
}, { retry }) => {
  const email = emailFor("rosa", retry);
  addPerson(email, "Rosa Fictional", "employee");
  await page.goto("/requests/new");
  await signInAs(page, email, "Rosa Fictional");
  await page.getByLabel("Leave type").selectOption("ANNUAL");
  await enterDates(page, friday, friday);
  await page.getByRole("radio", { name: "Full day" }).check();

  // As if 12 hours had passed for this person.
  const database = new DatabaseSync(databaseUrl().replace("file:", ""));
  database
    .prepare('UPDATE "Session" SET "expiresAt" = ? WHERE "email" = ?')
    .run("2020-01-01T00:00:00.000+00:00", email);
  database.close();

  await submitButton(page).click();
  await expect(page.getByText("You are not signed in any more.")).toBeVisible();
  await page.getByRole("link", { name: "Sign in again" }).click();
  await signInAs(page, email, "Rosa Fictional");
  await expect(page).toHaveURL("/requests/new");
  await page.goto("/requests");
  await expect(page.getByText("You have no leave requests.")).toBeVisible();
});
