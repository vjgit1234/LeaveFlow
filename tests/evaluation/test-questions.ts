import { readFileSync } from "node:fs";
import path from "node:path";
import type { UnansweredPart } from "@/domain/leave/balance-questions";
import type { LeaveType } from "@/domain/leave/balances";

export interface TestQuestion {
  number: string;
  question: string;
  earlierQuestions: string[];
  /** As written in the list, for the report. */
  expected: string;
  types: LeaveType[];
  notes: UnansweredPart[];
}

const LIST = path.resolve(
  __dirname,
  "../../specs/004-leave-balance-questions/test-questions.md",
);

const TYPES: Record<string, LeaveType> = {
  Annual: "ANNUAL",
  Sick: "SICK",
  Unpaid: "UNPAID",
};
const NOTES: Record<string, UnansweredPart> = {
  "cannot answer the rest": "SOMETHING_ELSE",
  "unknown leave type": "UNKNOWN_LEAVE_TYPE",
  "own balance only": "OTHER_PERSON",
};

function find<T>(names: Record<string, T>, name: string): T {
  if (!(name in names)) {
    throw new Error(`"${name}" in the question list is not known.`);
  }
  return names[name];
}

/** Reads the list that the Product Owner agreed to. */
export function readTestQuestions(): {
  inScope: TestQuestion[];
  outOfScope: TestQuestion[];
} {
  const rows = readFileSync(LIST, "utf8")
    .split("\n")
    .filter((line) => /^\| [IO]\d+ \|/.test(line))
    .map((line) =>
      line
        .split("|")
        .slice(1, -1)
        .map((cell) => cell.trim()),
    );
  return {
    inScope: rows
      .filter(([number]) => number.startsWith("I"))
      .map(([number, earlier, question, expected]) => {
        const [types, note] = expected.split("; note: ");
        return {
          number,
          question,
          earlierQuestions: earlier === "—" ? [] : earlier.split(" / "),
          expected,
          types: types.split(", ").map((name) => find(TYPES, name)),
          notes: note ? [find(NOTES, note)] : [],
        };
      }),
    outOfScope: rows
      .filter(([number]) => number.startsWith("O"))
      .map(([number, question, expected]) => ({
        number,
        question,
        earlierQuestions: [],
        expected,
        types: [],
        notes: [],
      })),
  };
}
