import { logUnexpectedError } from "@/application/log-unexpected-error";
import type { GoogleAccount, GoogleSignIn } from "@/data/google";
import { findListedPerson } from "@/data/people";
import { normalizeEmail } from "@/domain/sign-in/rules";
import type { PrismaClient } from "@/generated/prisma/client";
import { startSession } from "./current-person";
import { readStarted } from "./start-sign-in";

export type SignInProblem =
  "no-access" | "cancelled" | "failed" | "unavailable";

export type FinishResult =
  | { ok: true; token: string; next: string }
  | { ok: false; problem: SignInProblem; next: string };

/**
 * Handles Google's reply, in the order of the steps in the contract
 * (specs/005-sign-in/contracts/sign-in.md). Only the last step signs in.
 */
export async function finishSignIn({
  prisma,
  google,
  started: startedText,
  parameters,
  now,
}: {
  prisma: PrismaClient;
  google: GoogleSignIn | null;
  /** The cookie of the browser, unchecked. */
  started: string | undefined;
  /** What Google sent through the browser, unchecked. */
  parameters: URLSearchParams;
  now: Date;
}): Promise<FinishResult> {
  // 1. This browser started a sign-in, and the reply belongs to it.
  const started = readStarted(startedText, now);
  if (!google || !started || parameters.get("state") !== started.state) {
    return { ok: false, problem: "failed", next: started?.next ?? "/" };
  }
  const { next } = started;
  const refuse = (problem: SignInProblem): FinishResult => ({
    ok: false,
    problem,
    next,
  });

  // 2. The person did not cancel.
  if (parameters.get("error") === "access_denied") {
    return refuse("cancelled");
  }

  // 3. The reply is really from Google, and meant for this sign-in.
  let account: GoogleAccount;
  try {
    account = await google.readReply(parameters, started);
    if (account.email === null) {
      throw new Error("Google reported no email address.");
    }
  } catch (error) {
    logUnexpectedError("Google's reply was not accepted", error);
    return refuse("failed");
  }

  // 4. Google confirms the address.
  if (!account.isConfirmed) {
    return refuse("no-access");
  }

  // 5. and 6. The address is on the list, and the sign-in is saved.
  const email = normalizeEmail(account.email);
  try {
    return await prisma.$transaction(async (tx): Promise<FinishResult> => {
      const person = email && (await findListedPerson(tx, { email }));
      if (!person) {
        return refuse("no-access");
      }
      const token = await startSession(tx, person, now);
      return { ok: true, token, next };
    });
  } catch (error) {
    logUnexpectedError("Saving a sign-in failed", error);
    return refuse("failed");
  }
}
