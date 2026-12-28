import {
  MAX_EARLIER_QUESTIONS,
  MAX_QUESTION_LENGTH,
} from "@/domain/leave/balance-questions";

export type QuestionProblem =
  | { kind: "EMPTY" }
  | { kind: "TOO_LONG"; length: number; maxLength: number }
  | { kind: "INVALID_REQUEST" };

export type ParsedQuestion =
  | { ok: true; question: string; earlierQuestions: string[] }
  | { ok: false; problem: QuestionProblem };

/** The user that the question box was opened for, if the browser sent one. */
export function readBoxUserId(body: unknown): unknown {
  return (body as { boxUserId?: unknown } | null | undefined)?.boxUserId;
}

/** Also used by the question box, before it sends anything. */
export function checkQuestionText(untrimmed: string): QuestionProblem | null {
  const text = untrimmed.trim();
  if (text === "") {
    return { kind: "EMPTY" };
  }
  if (text.length > MAX_QUESTION_LENGTH) {
    return {
      kind: "TOO_LONG",
      length: text.length,
      maxLength: MAX_QUESTION_LENGTH,
    };
  }
  return null;
}

/** Checks what the browser sent. Only the latest earlier questions count. */
export function parseQuestion(body: unknown): ParsedQuestion {
  const { question, earlierQuestions } = (body ?? {}) as {
    question?: unknown;
    earlierQuestions?: unknown;
  };
  const invalid = {
    ok: false,
    problem: { kind: "INVALID_REQUEST" },
  } as const;
  if (typeof question !== "string" || !Array.isArray(earlierQuestions)) {
    return invalid;
  }

  const problem = checkQuestionText(question);
  if (problem) {
    return { ok: false, problem };
  }

  const earlier: string[] = [];
  for (const text of earlierQuestions.slice(-MAX_EARLIER_QUESTIONS)) {
    if (typeof text !== "string" || checkQuestionText(text)) {
      return invalid;
    }
    earlier.push(text.trim());
  }
  return { ok: true, question: question.trim(), earlierQuestions: earlier };
}
