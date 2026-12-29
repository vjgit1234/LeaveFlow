import { createHash, randomBytes } from "node:crypto";
import type { Person } from "@/application/people/person";
import { findListedPerson } from "@/data/people";
import { createSession, deleteSession, findSession } from "@/data/sessions";
import { hasEnded, SIGN_IN_MS, signInEnd } from "@/domain/sign-in/rules";
import type { Prisma } from "@/generated/prisma/client";

export const SESSION_COOKIE = "leaveflow_session";

/** The database holds only this, so a copy of it reveals no usable code. */
export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

/** Whether browsers must send LeaveFlow's cookies over HTTPS only. */
export function usesHttps(): boolean {
  return process.env.LEAVEFLOW_URL?.startsWith("https://") ?? false;
}

/**
 * Starts a sign-in and returns the code for the cookie. Ends the sign-in that
 * this browser had until now, because its cookie is about to be replaced.
 */
export async function startSession(
  db: Prisma.TransactionClient,
  person: { id: string; email: string | null },
  now: Date,
  replacedToken?: string,
): Promise<string> {
  if (replacedToken) {
    await deleteSession(db, hashToken(replacedToken));
  }
  const token = randomBytes(32).toString("base64url");
  await createSession(db, {
    tokenHash: hashToken(token),
    personId: person.id,
    email: person.email,
    expiresAt: signInEnd(now),
  });
  return token;
}

export function sessionCookie(token: string) {
  return {
    name: SESSION_COOKIE,
    value: token,
    httpOnly: true,
    sameSite: "lax",
    secure: usesHttps(),
    path: "/",
    maxAge: SIGN_IN_MS / 1000,
  } as const;
}

/**
 * The person whom this code belongs to, if the sign-in has not ended and the
 * person is still on the list. Name and role come from the list as it is now
 * (FR-009).
 */
export async function findPersonByToken({
  db,
  token,
  now,
}: {
  db: Prisma.TransactionClient;
  token: string | undefined;
  now: Date;
}): Promise<Person | null> {
  if (!token) {
    return null;
  }
  const session = await findSession(db, hashToken(token));
  if (!session || hasEnded(session.expiresAt, now)) {
    return null;
  }
  if (process.env.NODE_ENV !== "production") {
    const { findStandInUser } = await import("@/application/stand-in-users");
    const standInUser = findStandInUser(session.personId);
    if (standInUser) {
      return standInUser;
    }
  }
  const person = await findListedPerson(db, { id: session.personId });
  return person && { id: person.id, name: person.name, role: person.role };
}
