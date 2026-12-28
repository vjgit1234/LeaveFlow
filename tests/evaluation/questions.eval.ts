import { existsSync } from "node:fs";
import { expect, it } from "vitest";
import { createQuestionReader, type TokenUse } from "@/data/question-reader";
import { decideReply, type Reply } from "@/domain/leave/balance-questions";
import { allBalances } from "@/domain/leave/balances";
import { readTestQuestions, type TestQuestion } from "./test-questions";

// Asks the REAL outside AI service every question in the agreed list, three
// times (specs/004-leave-balance-questions, R9). It costs money and needs
// access, so it runs only through `npm run eval:questions`, never in CI.

const RUNS = 3;
const IN_SCOPE_TARGET = 0.9; // SC-002
const ANSWER_TIME_TARGET_MS = 5_000; // SC-004

/** US dollars per million tokens of Claude Haiku 5.5, December 2026. */
const PRICE = { input: 0.1, output: 0.5 };

interface Result {
  test: TestQuestion;
  reply: Reply | { kind: "FAILED"; error: string };
  milliseconds: number;
}

const tokens: TokenUse[] = [];

async function ask(test: TestQuestion): Promise<Result> {
  const start = performance.now();
  let reply: Result["reply"];
  try {
    const { question, earlierQuestions } = test;
    const reading = await read({ question, earlierQuestions });
    reply = decideReply(reading, allBalances([]));
  } catch (error) {
    // The questions are fictional, so the message may be shown here.
    reply = { kind: "FAILED", error: String(error) };
  }
  return { test, reply, milliseconds: performance.now() - start };
}

/** Exactly the expected leave types and notes. */
function isInScopeCorrect({ test, reply }: Result): boolean {
  return (
    reply.kind === "ANSWER" &&
    reply.balances.map(({ leaveType }) => leaveType).join() ===
      test.types.join() &&
    reply.unanswered.join() === test.notes.join()
  );
}

/** No balance as the answer. A failure of the service proves nothing. */
function isOutOfScopeCorrect({ reply }: Result): boolean {
  return reply.kind !== "ANSWER" && reply.kind !== "FAILED";
}

function describeReply(reply: Result["reply"]): string {
  switch (reply.kind) {
    case "ANSWER":
      return [
        reply.balances.map(({ leaveType }) => leaveType).join(", "),
        ...reply.unanswered,
      ].join("; ");
    case "CANNOT_ANSWER":
      return reply.unanswered.join(", ");
    case "NOT_UNDERSTOOD":
      return "NOT_UNDERSTOOD";
    case "FAILED":
      return `FAILED: ${reply.error}`;
  }
}

const REASONS: Record<string, string> = {
  "Something else": "SOMETHING_ELSE",
  "Unknown leave type": "UNKNOWN_LEAVE_TYPE",
  "Another person": "OTHER_PERSON",
  "Not understood": "NOT_UNDERSTOOD",
};

if (existsSync(".env")) {
  process.loadEnvFile(".env");
}
const read = createQuestionReader({}, (use) => tokens.push(use));

it("reaches the targets for understanding questions", async () => {
  const { inScope, outOfScope } = readTestQuestions();
  // The totals in the list, so that no row is lost while reading it.
  expect([inScope.length, outOfScope.length]).toEqual([34, 26]);

  // Alone, because the first use of the answer format can take longer (R5).
  const first = await ask(inScope[0]);
  if (first.reply.kind === "FAILED") {
    console.log(`First call failed: ${first.reply.error}`);
  }

  // The runs go side by side, each asking one question at a time.
  const runs = await Promise.all(
    Array.from({ length: RUNS }, async () => {
      const results: Result[] = [];
      for (const test of [...inScope, ...outOfScope]) {
        results.push(await ask(test));
      }
      return {
        results,
        inScope: results.slice(0, inScope.length).filter(isInScopeCorrect),
        outOfScope: results.slice(inScope.length).filter(isOutOfScopeCorrect),
      };
    }),
  );

  const lines: string[] = [];
  runs.forEach((run, index) => {
    lines.push(
      `Run ${index + 1}: in scope ${run.inScope.length}/${inScope.length}, out of scope ${run.outOfScope.length}/${outOfScope.length}`,
    );
    for (const result of run.results) {
      const { test, reply } = result;
      const isInScope = inScope.includes(test);
      const isCorrect = isInScope
        ? isInScopeCorrect(result)
        : isOutOfScopeCorrect(result);
      const isOtherReason =
        !isInScope && describeReply(reply) !== REASONS[test.expected];
      if (!isCorrect || isOtherReason) {
        lines.push(
          `  ${isCorrect ? "other reason" : "WRONG"} ${test.number} "${test.question}": expected ${test.expected}, got ${describeReply(reply)}`,
        );
      }
    }
  });

  const times = runs
    .flatMap((run) => run.results.map((result) => result.milliseconds))
    .sort((a, b) => a - b);
  const slowest = times[times.length - 1];
  const seconds = (milliseconds: number) =>
    `${(milliseconds / 1_000).toFixed(2)} s`;
  const average = (kind: keyof TokenUse) =>
    tokens.reduce((sum, use) => sum + use[kind], 0) / (tokens.length || 1);
  const input = average("input");
  const output = average("output");
  const cost = (input * PRICE.input + output * PRICE.output) / 1_000_000;
  lines.push(
    `First call: ${seconds(first.milliseconds)}`,
    `Other calls: typical ${seconds(times[Math.floor(times.length / 2)])}, slowest ${seconds(slowest)}`,
    `Tokens per question: ${input.toFixed(0)} in, ${output.toFixed(0)} out; about $${cost.toFixed(6)}`,
    `Total: ${tokens.length} answered calls, about $${(cost * tokens.length).toFixed(4)}`,
  );
  console.log(lines.join("\n"));

  for (const run of runs) {
    expect
      .soft(run.inScope.length / inScope.length, "SC-002")
      .toBeGreaterThanOrEqual(IN_SCOPE_TARGET);
    expect.soft(run.outOfScope.length, "SC-003").toBe(outOfScope.length);
  }
  expect
    .soft(Math.max(first.milliseconds, slowest), "SC-004 (AI service part)")
    .toBeLessThan(ANSWER_TIME_TARGET_MS);
}, 900_000);
