import { cookies } from "next/headers";
import { getGoogleSignIn } from "@/data/google";
import { getPrisma } from "@/data/prisma";
import { SESSION_COOKIE, sessionCookie, startSession } from "./session";
import { finishSignIn, type FinishResult } from "./finish-sign-in";
import { signOut } from "./sign-out";
import { findStandInPerson } from "./stand-in-sign-in";
import { STARTED_COOKIE, startedCookie, startSignIn } from "./start-sign-in";

// What the addresses for signing in and out call, for the current browser.

/** Whether a browser says that another website sent this request. */
export function isFromAnotherSite(request: Request): boolean {
  const site = request.headers.get("sec-fetch-site");
  if (site === "cross-site" || site === "same-site") {
    return true;
  }
  const origin = request.headers.get("origin");
  if (site === "same-origin" || origin === null) {
    return false;
  }
  // The setting comes first: a reverse proxy can replace the Host header.
  const ownHost =
    URL.parse(process.env.LEAVEFLOW_URL ?? "")?.host ??
    request.headers.get("host")?.toLowerCase();
  return !ownHost || URL.parse(origin)?.host !== ownHost;
}

/** Returns Google's address, or null if signing in is not possible now. */
export async function startGoogleSignIn(next: unknown): Promise<string | null> {
  const result = await startSignIn({
    google: getGoogleSignIn(),
    next,
    now: new Date(),
  });
  if (!result.ok) {
    return null;
  }
  (await cookies()).set(startedCookie(result.started));
  return result.url;
}

export async function finishGoogleSignIn(
  parameters: URLSearchParams,
): Promise<FinishResult> {
  const cookieStore = await cookies();
  const started = cookieStore.get(STARTED_COOKIE)?.value;
  // Each start can be used once.
  cookieStore.delete({ name: STARTED_COOKIE, path: "/sign-in" });
  const result = await finishSignIn({
    prisma: getPrisma(),
    google: getGoogleSignIn(),
    started,
    parameters,
    replacedToken: cookieStore.get(SESSION_COOKIE)?.value,
    now: new Date(),
  });
  if (result.ok) {
    cookieStore.set(sessionCookie(result.token));
  }
  return result;
}

/** Returns false if there is no such stand-in user, as in production. */
export async function signInAsStandInUser(id: unknown): Promise<boolean> {
  const user = await findStandInPerson(id);
  if (!user) {
    return false;
  }
  const cookieStore = await cookies();
  const token = await startSession(
    getPrisma(),
    { id: user.id, email: null },
    new Date(),
    cookieStore.get(SESSION_COOKIE)?.value,
  );
  cookieStore.set(sessionCookie(token));
  return true;
}

export async function signOutHere(): Promise<void> {
  const cookieStore = await cookies();
  await signOut({
    prisma: getPrisma(),
    token: cookieStore.get(SESSION_COOKIE)?.value,
    now: new Date(),
  });
  cookieStore.delete(SESSION_COOKIE);
}
