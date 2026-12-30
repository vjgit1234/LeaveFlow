import { logUnexpectedError } from "@/application/log-unexpected-error";
import type { GoogleAccount, GoogleSignIn } from "@/data/google";
import { findListedPerson } from "@/data/people";
import { normalizeEmail } from "@/domain/sign-in/rules";
import type { PrismaClient } from "@/generated/prisma/client";
import { startSession } from "./session";
import { recordEvent } from "./record";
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
  replacedToken,
  now,
}: {
  prisma: PrismaClient;
  google: GoogleSignIn | null;
  /** The cookie of the browser, unchecked. */
  started: string | undefined;
  /** What Google sent through the browser, unchecked. */
  parameters: URLSearchParams;
  /** The code of the sign-in that this browser has until now, if any. */
  replacedToken?: string;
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
  /** A refusal stays a refusal if it cannot be recorded. */
  const record = async (
    kind: "FAILED" | "EMAIL_NOT_CONFIRMED",
    email: string | null,
  ) => {
    try {
      await recordEvent(prisma, { kind, email, at: now });
    } catch (error) {
      logUnexpectedError("Recording a refused sign-in failed", error);
    }
  };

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
    await record("FAILED", null);
    return refuse("failed");
  }

  // 4. Google confirms the address.
  if (!account.isConfirmed) {
    await record("EMAIL_NOT_CONFIRMED", account.email);
    return refuse("no-access");
  }

  // 5. to 7. The address is on the list, and the sign-in is saved and recorded.
  const email = normalizeEmail(account.email);
  try {
    return await prisma.$transaction(async (tx): Promise<FinishResult> => {
      const person = email && (await findListedPerson(tx, { email }));
      if (!person) {
        await recordEvent(tx, {
          kind: "NOT_LISTED",
          email: account.email,
          at: now,
        });
        return refuse("no-access");
      }
      const token = await startSession(tx, person, now, replacedToken);
      await recordEvent(tx, { kind: "SIGNED_IN", email, at: now });
      return { ok: true, token, next };
    });
  } catch (error) {
    logUnexpectedError("Saving a sign-in failed", error);
    return refuse("failed");
  }
}
