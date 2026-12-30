import { finishSignIn } from "@/application/sign-in/finish-sign-in";
import { startSignIn } from "@/application/sign-in/start-sign-in";
import { createGoogleSignIn, type GoogleSignIn } from "@/data/google";
import type { PrismaClient } from "@/generated/prisma/client";
import { startFakeGoogle } from "../fake-google.mjs";

export const NOW = new Date("2027-03-01T12:00:00.000Z");
export const LEAVEFLOW_URL = "http://localhost:3999";

export function addToList(
  prisma: PrismaClient,
  email: string,
  name: string,
  role: "EMPLOYEE" | "MANAGER" = "EMPLOYEE",
) {
  return prisma.person.create({ data: { email, name, role } });
}

export async function startFakeSignIn() {
  const fake = await startFakeGoogle();
  const google = createGoogleSignIn({
    clientId: "fake-client",
    clientSecret: "fake-secret-for-tests",
    leaveFlowUrl: LEAVEFLOW_URL,
    testIssuer: fake.url,
  });
  return { fake, google };
}

/** Starts a sign-in, which must be possible. */
export async function start(google: GoogleSignIn, next?: unknown, now = NOW) {
  const result = await startSignIn({ google, next, now });
  if (!result.ok) {
    throw new Error("The sign-in was not started.");
  }
  return result;
}

/** Chooses on Google's page, and returns what Google sends back. */
export async function chooseAtGoogle(
  url: string,
  choice: Record<string, string>,
): Promise<URLSearchParams> {
  await fetch(url);
  const address = new URL(url);
  for (const [name, value] of Object.entries(choice)) {
    address.searchParams.set(name, value);
  }
  const response = await fetch(address, { redirect: "manual" });
  return new URL(response.headers.get("location") ?? "").searchParams;
}

/** Signs in with this choice on Google's page. */
export async function signInWith(
  prisma: PrismaClient,
  google: GoogleSignIn,
  choice: Record<string, string>,
  next?: unknown,
) {
  const { url, started } = await start(google, next);
  const parameters = await chooseAtGoogle(url, choice);
  return finishSignIn({ prisma, google, started, parameters, now: NOW });
}

/** Runs this while a table of the test database is missing. */
export async function withoutTable<T>(
  prisma: PrismaClient,
  table: "Person" | "SignInEvent",
  action: () => Promise<T>,
): Promise<T> {
  await prisma.$executeRawUnsafe(`ALTER TABLE "${table}" RENAME TO "Missing"`);
  try {
    return await action();
  } finally {
    await prisma.$executeRawUnsafe(
      `ALTER TABLE "Missing" RENAME TO "${table}"`,
    );
  }
}
