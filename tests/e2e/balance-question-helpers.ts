import { expect, type Page } from "@playwright/test";
import { actAs, fridayWithoutHolidays } from "./leave-request-helpers";

// The fake AI service in start-server.mjs understands the questions that
// these tests ask. Only employee-1 records requests in these tests, and every
// test withdraws them, because the later test files share the database.

/** Weeks that no test in another file uses for employee-1. */
export const FREE_FRIDAY = fridayWithoutHolidays(14);

export const box = (page: Page) =>
  page.getByRole("region", { name: "Ask about your balance" });

export const conversation = (page: Page) => box(page).getByRole("log");

export const questionField = (page: Page) =>
  box(page).getByLabel("Your question");

export async function openBox(page: Page) {
  await page.getByRole("button", { name: "Ask about my balance" }).click();
  await expect(box(page)).toBeVisible();
}

/** Asks a question without waiting for the reply. */
export async function ask(page: Page, question: string) {
  await questionField(page).fill(question);
  await box(page).getByRole("button", { name: "Ask" }).click();
}

/** Asks a question and expects this text in the newest reply. */
export async function askAndExpect(page: Page, question: string, text: string) {
  const entries = conversation(page).locator(":scope > div");
  const count = await entries.count();
  await ask(page, question);
  await expect(entries).toHaveCount(count + 1);
  await expect(entries.last()).toContainText(question);
  await expect(entries.last()).toContainText(text);
}

/** Withdraws every Pending request of the current person. */
export async function withdrawAll(page: Page) {
  await page.goto("/requests");
  await expect(page.getByText("Requests of")).toBeVisible();
  const withdraw = page.getByRole("button", { name: /^Withdraw / });
  for (let left = await withdraw.count(); left > 0; left--) {
    await withdraw.first().click();
    await page.getByRole("button", { name: "Yes, withdraw" }).click();
    await expect(withdraw).toHaveCount(left - 1);
  }
}

/** Starts as employee-1 without Pending requests, also after a failed test. */
export async function startAsEmployee1(page: Page) {
  await page.goto("/requests");
  await actAs(page, "employee-1");
  await withdrawAll(page);
}
