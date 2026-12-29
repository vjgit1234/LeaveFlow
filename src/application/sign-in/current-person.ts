import { io } from "next/cache";
import { cookies } from "next/headers";
import type { Person } from "@/application/people/person";
import { getPrisma } from "@/data/prisma";
import { findPersonByToken, SESSION_COOKIE } from "./session";

/** The person signed in in this browser, or null. */
export async function getCurrentPerson(): Promise<Person | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  // Never answer from a page that was prepared earlier.
  await io();
  return findPersonByToken({ db: getPrisma(), token, now: new Date() });
}
