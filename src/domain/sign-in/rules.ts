const HOUR_MS = 60 * 60 * 1000;

/** A sign-in ends by itself after this time, also while in use (FR-008). */
export const SIGN_IN_MS = 12 * HOUR_MS;

/** Entries in the record of sign-ins are kept this long (FR-013). */
const RECORD_MS = 90 * 24 * HOUR_MS;

const MAX_EMAIL_LENGTH = 254;
const MAX_NAME_LENGTH = 100;
const MAX_PATH_LENGTH = 1_000;

/** Addresses that are steps of signing in or out, not pages to return to. */
const NOT_PAGES = /^\/(sign-in|sign-out|balance-questions)(\/|$)/;

export function signInEnd(start: Date): Date {
  return new Date(start.getTime() + SIGN_IN_MS);
}

export function hasEnded(end: Date, now: Date): boolean {
  return now.getTime() >= end.getTime();
}

/** Entries from before this moment are deleted and never shown. */
export function oldestRecordKept(now: Date): Date {
  return new Date(now.getTime() - RECORD_MS);
}

/** The form in which addresses are stored and compared, or null if invalid. */
export function normalizeEmail(text: string): string | null {
  const email = text.trim().toLowerCase();
  return email.length <= MAX_EMAIL_LENGTH &&
    /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(email)
    ? email
    : null;
}

export function normalizeName(text: string): string | null {
  const name = text.trim();
  return name !== "" && name.length <= MAX_NAME_LENGTH ? name : null;
}

/**
 * The page to open after signing in. Anything but a path to a page within
 * LeaveFlow becomes the home page, so that a link cannot lead people to
 * another website (R5).
 */
export function pageToOpen(path: unknown): string {
  if (
    typeof path !== "string" ||
    path.length > MAX_PATH_LENGTH ||
    !path.startsWith("/") ||
    // Browsers read a backslash as a slash, and ignore some control characters.
    /[\\\u0000-\u001f\u007f]/.test(path)
  ) {
    return "/";
  }
  const base = "http://leaveflow.invalid";
  const url = URL.parse(path, base);
  if (
    !url ||
    url.origin !== base ||
    url.pathname.startsWith("//") ||
    NOT_PAGES.test(url.pathname)
  ) {
    return "/";
  }
  return url.pathname + url.search;
}
