import { logUnexpectedError } from "@/application/leave-requests/log-unexpected-error";
import type { Person } from "@/application/people/person";
import { getCurrentPerson } from "@/application/sign-in/current-person";
import { findPendingRequests } from "@/data/leave-requests";
import { getPrisma } from "@/data/prisma";
import { readQuestion, type QuestionReader } from "@/data/question-reader";
import { decideReply, type Reply } from "@/domain/leave/balance-questions";
import { allBalances, type Balance } from "@/domain/leave/balances";
import type { PrismaClient } from "@/generated/prisma/client";
import {
  parseQuestion,
  readBoxUserId,
  type QuestionProblem,
} from "./parse-question";

export type QuestionReply =
  | Reply
  /** No balances if they could not be read either (FR-014). */
  | { kind: "SYSTEM_PROBLEM"; ownBalances: Balance[] | null }
  | { kind: "NOT_SIGNED_IN" }
  | { kind: "USER_SWITCHED" }
  | QuestionProblem;

/**
 * Answers a question about the current user's own balance. Nothing is sent to
 * the AI service unless the user, the question and the balances are in order.
 * Neither the question nor the answer is stored or logged (FR-011).
 */
export async function answerQuestion({
  prisma,
  user,
  body,
  readQuestion,
}: {
  prisma: PrismaClient;
  user: Person | null;
  /** What the browser sent, unchecked. */
  body: unknown;
  readQuestion: QuestionReader;
}): Promise<QuestionReply> {
  if (!user) {
    return { kind: "NOT_SIGNED_IN" };
  }
  // Only compared: the balance read is always the current user's (R7).
  if (readBoxUserId(body) !== user.id) {
    return { kind: "USER_SWITCHED" };
  }
  const parsed = parseQuestion(body);
  if (!parsed.ok) {
    return parsed.problem;
  }

  let ownBalances: Balance[];
  try {
    ownBalances = allBalances(await findPendingRequests(prisma, user.id));
  } catch (error) {
    logUnexpectedError("Reading leave balances failed", error);
    return { kind: "SYSTEM_PROBLEM", ownBalances: null };
  }

  try {
    const { question, earlierQuestions } = parsed;
    const reading = await readQuestion({ question, earlierQuestions });
    return decideReply(reading, ownBalances);
  } catch (error) {
    logUnexpectedError("Interpreting a balance question failed", error);
    return { kind: "SYSTEM_PROBLEM", ownBalances };
  }
}

/** Answers for the person signed in in this browser. */
export async function answerMyQuestion(body: unknown): Promise<QuestionReply> {
  const user = await getCurrentPerson();
  return answerQuestion({ prisma: getPrisma(), user, body, readQuestion });
}
