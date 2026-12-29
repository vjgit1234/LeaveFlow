import { readFileSync } from "node:fs";
import { expect, type Page } from "@playwright/test";
import { runCommand } from "../integration/run-command";
import { E2E_INFO_FILE } from "./info-file.mjs";
import { signInHeading, untilReady } from "./leave-request-helpers";

// Signs in through the fake Google in start-server.mjs. The list of people is
// maintained with the administrator's own command. Each test uses its own
// people, so that the stand-in users' data stays as other tests expect.

export function databaseUrl(): string {
  return JSON.parse(readFileSync(E2E_INFO_FILE, "utf8")).databaseUrl;
}

/** Runs a command that must succeed. */
export function people(...args: string[]) {
  const { status, stderr } = runCommand(databaseUrl(), "people", ...args);
  expect(stderr).toBe("");
  expect(status).toBe(0);
}

export function addPerson(
  email: string,
  name: string,
  role: "employee" | "manager",
) {
  people("add", "--email", email, "--name", name, "--role", role);
}

/** Different addresses for each test and attempt. */
export const emailFor = (name: string, retry: number) =>
  `${name}.${retry}@example.com`;

/** Goes from the sign-in page to Google's account page. */
export async function goToGoogle(page: Page) {
  await page.getByRole("button", { name: "Sign in with Google" }).click();
  await expect(
    page.getByRole("heading", { name: "Choose an account" }),
  ).toBeVisible();
}

export async function chooseAccount(page: Page, email: string) {
  await goToGoogle(page);
  await page.getByLabel("Email").fill(email);
  await page.getByRole("button", { name: "Continue" }).click();
}

/** Signs in on the sign-in page, and expects to get in. */
export async function signInAs(page: Page, email: string, name: string) {
  await expect(signInHeading(page)).toBeVisible();
  await chooseAccount(page, email);
  await expect(page.getByText(`Signed in as ${name}`)).toBeVisible();
  await untilReady(page);
}
