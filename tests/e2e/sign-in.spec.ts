import { expect, test } from "@playwright/test";
import { askAndExpect, openBox } from "./balance-question-helpers";
import {
  fridayWithoutHolidays,
  ownRequest,
  shownDate,
  signInHeading,
  signOut,
  signOutButton,
  submitRequest,
} from "./leave-request-helpers";
import { addPerson, emailFor, signInAs } from "./sign-in-helpers";

// Critical journey: Story 1.

// The development server compiles pages during these tests.
test.slow();

test("signs in with Google and shows only the person's own leave", async ({
  page,
}, { retry }) => {
  const erin = emailFor("erin", retry);
  const finn = emailFor("finn", retry);
  addPerson(erin, "Erin Fictional", "employee");
  addPerson(finn, "Finn Imaginary", "employee");
  const friday = fridayWithoutHolidays(3);

  // AS-1.1, AS-1.6: the page that a link leads to opens after signing in.
  // Capital letters in the address make no difference.
  await page.goto("/requests/new");
  await signInAs(page, erin.toUpperCase(), "Erin Fictional");
  await expect(page).toHaveURL("/requests/new");
  await expect(page.getByText("Submitting as Erin Fictional")).toBeVisible();

  // AS-1.9
  await openBox(page);
  await askAndExpect(
    page,
    "What are my balances?",
    "You have 15 Annual days, 10 Sick days and 10 Unpaid days left.",
  );

  // AS-1.2
  await submitRequest(page, { type: "ANNUAL", start: friday, end: friday });
  await page.goto("/requests");
  await expect(page.getByText("Requests of Erin Fictional")).toBeVisible();
  await expect(ownRequest(page, friday)).toHaveCount(1);

  // AS-1.4
  await expect(
    page.getByRole("link", { name: "Employees' requests" }),
  ).toHaveCount(0);
  await page.goto("/team-requests");
  await expect(
    page.getByText("Only the manager can see the employees' requests."),
  ).toBeVisible();

  // AS-1.3; A-4: without a page to return to, the home page opens.
  await signOut(page);
  await expect(page).toHaveURL("/sign-in?signed-out=yes");
  await signInAs(page, finn, "Finn Imaginary");
  await expect(page).toHaveURL("/");
  await page.getByRole("link", { name: "My requests", exact: true }).click();
  await expect(page.getByText("You have no leave requests.")).toBeVisible();
  await openBox(page);
  await askAndExpect(
    page,
    "How many annual leave days do I have left?",
    "You have 15 Annual days left.",
  );
});

test("AS-1.5, AS-1.8: shows every manager the employees' requests, but not each other's", async ({
  page,
}, { retry }) => {
  const people = [
    [emailFor("gita", retry), `Gita Invented ${retry}`, "employee"],
    [emailFor("max", retry), `Max Invented ${retry}`, "manager"],
    [emailFor("mia", retry), `Mia Invented ${retry}`, "manager"],
  ] as const;
  const friday = fridayWithoutHolidays(4);
  const reason = "Fictional private words";

  await page.goto("/requests/new");
  for (const [email, name, role] of people) {
    addPerson(email, name, role);
    await signInAs(page, email, name);
    await submitRequest(page, {
      type: "SICK",
      start: friday,
      end: friday,
      reason,
    });
    await signOut(page);
  }

  const [[, employee], ...managers] = people;
  for (const [email, name] of managers) {
    await signInAs(page, email, name);
    await page.getByRole("link", { name: "Employees' requests" }).click();
    const requests = page.getByRole("list", { name: "Employees' requests" });
    const request = requests.getByRole("listitem").filter({
      has: page.getByRole("heading", { name: employee }),
    });
    await expect(request).toContainText(shownDate(friday));
    for (const [, manager] of managers) {
      await expect(requests).not.toContainText(manager);
    }
    // No stand-in users' requests either.
    await expect(requests).not.toContainText("Example");
    const source = await (await page.request.get("/team-requests")).text();
    expect(source).toContain(shownDate(friday));
    expect(source).not.toContain(reason);
    await signOut(page);
  }
});

test("AS-1.7, FR-007: names the person on every page, and offers no other", async ({
  page,
}, { retry }) => {
  const email = emailFor("mona", retry);
  addPerson(email, "Mona Fictional", "manager");
  // The setting of the old menu has no effect.
  await page.context().addCookies([
    {
      name: "leaveflow_stand_in_user",
      value: "employee-1",
      url: "http://localhost:3100",
    },
  ]);
  await page.goto("/");
  await expect(signInHeading(page)).toBeVisible();
  await signInAs(page, email, "Mona Fictional");

  for (const path of ["/", "/requests", "/requests/new", "/team-requests"]) {
    await page.goto(path);
    await expect(page.getByText("Signed in as Mona Fictional")).toBeVisible();
    await expect(signOutButton(page)).toBeVisible();
    await expect(page.getByText("Avery Example")).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Switch" })).toHaveCount(0);
    await expect(page.getByLabel("Switch to")).toHaveCount(0);
  }

  // A signed-in person has no use for the sign-in page.
  await page.goto("/sign-in");
  await expect(page).toHaveURL("/");
});
