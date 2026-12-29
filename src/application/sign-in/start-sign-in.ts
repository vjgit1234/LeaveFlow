import { logUnexpectedError } from "@/application/log-unexpected-error";
import type { GoogleSignIn, SignInSecrets } from "@/data/google";
import { pageToOpen } from "@/domain/sign-in/rules";
import { usesHttps } from "./current-person";

export const STARTED_COOKIE = "leaveflow_sign_in";

const MAX_AGE_SECONDS = 10 * 60;

/** Kept in the browser that started the sign-in, until Google's reply. */
export interface StartedSignIn extends SignInSecrets {
  next: string;
  startedAt: number;
}

export type StartResult =
  { ok: true; url: string; started: string } | { ok: false };

/** Prepares the way to Google. Not possible without settings or Google. */
export async function startSignIn({
  google,
  next,
  now,
}: {
  google: GoogleSignIn | null;
  /** The page to open afterwards, unchecked. */
  next: unknown;
  now: Date;
}): Promise<StartResult> {
  if (!google) {
    return { ok: false };
  }
  try {
    const { url, secrets } = await google.start();
    const started: StartedSignIn = {
      ...secrets,
      next: pageToOpen(next),
      startedAt: now.getTime(),
    };
    return { ok: true, url, started: JSON.stringify(started) };
  } catch (error) {
    logUnexpectedError("Starting a sign-in with Google failed", error);
    return { ok: false };
  }
}

export function startedCookie(started: string) {
  return {
    name: STARTED_COOKIE,
    value: started,
    httpOnly: true,
    // Also sent when Google leads people back to LeaveFlow.
    sameSite: "lax",
    secure: usesHttps(),
    path: "/sign-in",
    maxAge: MAX_AGE_SECONDS,
  } as const;
}

/** Reads the cookie, or returns null if it is missing, damaged or too old. */
export function readStarted(
  text: string | undefined,
  now: Date,
): StartedSignIn | null {
  let value: Partial<Record<keyof StartedSignIn, unknown>> | null;
  try {
    value = JSON.parse(text ?? "null");
  } catch {
    return null;
  }
  const { state, nonce, codeVerifier, next, startedAt } = value ?? {};
  if (
    typeof state !== "string" ||
    typeof nonce !== "string" ||
    typeof codeVerifier !== "string" ||
    typeof startedAt !== "number"
  ) {
    return null;
  }
  const age = now.getTime() - startedAt;
  return age >= 0 && age <= MAX_AGE_SECONDS * 1000
    ? { state, nonce, codeVerifier, startedAt, next: pageToOpen(next) }
    : null;
}
