import { cookies } from "next/headers";
import { findStandInPerson } from "./stand-in-sign-in";
import { getPrisma } from "@/data/prisma";
import { SESSION_COOKIE, sessionCookie, startSession } from "./current-person";
import { signOut } from "./sign-out";

// What the addresses for signing in and out call, for the current browser.

/** Whether a browser says that another website sent this request. */
export function isFromAnotherSite(request: Request): boolean {
  const site = request.headers.get("sec-fetch-site");
  if (site === "cross-site" || site === "same-site") {
    return true;
  }
  const origin = request.headers.get("origin");
  return (
    origin !== null &&
    URL.parse(origin)?.host !== request.headers.get("host")?.toLowerCase()
  );
}

/** Returns false if there is no such stand-in user, as in production. */
export async function signInAsStandInUser(id: unknown): Promise<boolean> {
  const user = await findStandInPerson(id);
  if (!user) {
    return false;
  }
  const token = await startSession(
    getPrisma(),
    { id: user.id, email: null },
    new Date(),
  );
  (await cookies()).set(sessionCookie(token));
  return true;
}

export async function signOutHere(): Promise<void> {
  const cookieStore = await cookies();
  await signOut({
    prisma: getPrisma(),
    token: cookieStore.get(SESSION_COOKIE)?.value,
  });
  cookieStore.delete(SESSION_COOKIE);
}
