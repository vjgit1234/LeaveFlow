import { answerQuestion } from "@/application/balance-questions/answer-question";
import { findStandInUser } from "@/application/stand-in-users";
import {
  createQuestionReader,
  type QuestionReader,
} from "@/data/question-reader";
import type { Reading } from "@/domain/leave/balance-questions";
import type { PrismaClient } from "@/generated/prisma/client";
import { startFakeAiService } from "../fake-ai-service.mjs";

export function reading(changes: Partial<Reading> = {}): Reading {
  return {
    ownBalanceTypes: [],
    asksUnknownLeaveType: false,
    asksAboutOtherPerson: false,
    asksSomethingElse: false,
    ...changes,
  };
}

type FakeAnswer = ReturnType<Parameters<typeof startFakeAiService>[0]>;

/** Every way in which the fake service can fail to give a usable reading. */
export const FAILURES: [string, FakeAnswer][] = [
  ["server error", { failure: "ERROR" }],
  ["cut-off result", { failure: "CUT_OFF" }],
  ["no result", { reading: null }],
  ["missing field", { reading: { ownBalanceTypes: ["ANNUAL"] } }],
  [
    "unknown leave type",
    { reading: { ...reading(), ownBalanceTypes: ["PARENTAL"] } },
  ],
  [
    "field of the wrong kind",
    { reading: { ...reading(), asksSomethingElse: "no" } },
  ],
];

/** A question reader connected to a fake service with a changeable answer. */
export async function startFakeReader() {
  let next: FakeAnswer = { reading: reading() };
  const service = await startFakeAiService(() => next);
  return {
    url: service.url,
    requests: service.requests,
    stop: service.stop,
    read: createQuestionReader({
      baseURL: service.url,
      apiKey: "fake-key-for-tests",
    }),
    answerWith: (answer: FakeAnswer) => {
      next = answer;
    },
  };
}

/** Asks as a stand-in user, from a box opened for that user. */
export function askAs(
  prisma: PrismaClient,
  readQuestion: QuestionReader,
  userId: string,
  question: string,
  changes: Record<string, unknown> = {},
) {
  return answerQuestion({
    prisma,
    user: findStandInUser(userId),
    body: { question, earlierQuestions: [], boxUserId: userId, ...changes },
    readQuestion,
  });
}
