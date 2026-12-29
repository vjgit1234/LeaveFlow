import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import { answerQuestion } from "@/application/balance-questions/answer-question";
import { findStandInUser } from "@/application/stand-in-users";
import type { QuestionReader } from "@/data/question-reader";
import { askAs, reading } from "./balance-question-helpers";
import { createTestDatabase, type TestDatabase } from "./test-database";

describe("checking a question before it is answered", () => {
  let db: TestDatabase;
  const read = vi.fn<QuestionReader>();

  beforeAll(async () => {
    db = await createTestDatabase();
  });
  afterAll(async () => {
    await db?.cleanup();
  });
  beforeEach(() => {
    read.mockReset();
    read.mockResolvedValue(reading({ ownBalanceTypes: ["ANNUAL"] }));
  });

  const ask = (question: string, changes?: Record<string, unknown>) =>
    askAs(db.prisma, read, "employee-1", question, changes);

  it("FR-009: accepts 300 characters, not counting spaces around them", async () => {
    const question = "a".repeat(300);
    expect(await ask(`  ${question} `)).toMatchObject({ kind: "ANSWER" });
    expect(read).toHaveBeenCalledWith({ question, earlierQuestions: [] });
  });

  it("AS-2.3: refuses 301 characters", async () => {
    expect(await ask("a".repeat(301))).toEqual({
      kind: "TOO_LONG",
      length: 301,
      maxLength: 300,
    });
    expect(read).not.toHaveBeenCalled();
  });

  it.each(["", "   ", "\n\t"])("AS-2.3: refuses %j as empty", async (text) => {
    expect(await ask(text)).toEqual({ kind: "EMPTY" });
    expect(read).not.toHaveBeenCalled();
  });

  it("FR-009: uses the last 5 earlier questions, in order", async () => {
    await ask("And now?", {
      earlierQuestions: ["one", "two", "three", "four", "five", " six "],
    });
    expect(read).toHaveBeenCalledWith({
      question: "And now?",
      earlierQuestions: ["two", "three", "four", "five", "six"],
    });
  });

  it.each([
    ["question missing", { question: undefined }],
    ["question not a text", { question: 5 }],
    ["earlier questions missing", { earlierQuestions: undefined }],
    ["earlier questions not a list", { earlierQuestions: "one" }],
    ["earlier question not a text", { earlierQuestions: [{}] }],
    ["earlier question empty", { earlierQuestions: [" "] }],
    ["earlier question too long", { earlierQuestions: ["a".repeat(301)] }],
  ])("refuses a malformed request: %s", async (_name, changes) => {
    expect(await ask("Annual days?", changes)).toEqual({
      kind: "INVALID_REQUEST",
    });
    expect(read).not.toHaveBeenCalled();
  });

  it.each([null, undefined, "text", 5, []])(
    "refuses %j instead of a question",
    async (body) => {
      const user = findStandInUser("employee-1");
      expect(
        await answerQuestion({
          prisma: db.prisma,
          user,
          body,
          readQuestion: read,
        }),
      ).toEqual({ kind: "USER_SWITCHED" });
      expect(read).not.toHaveBeenCalled();
    },
  );

  it.each(["", "employee-99", "MANAGER"])(
    "FR-002: answers nobody for the user %j",
    async (userId) => {
      expect(await askAs(db.prisma, read, userId, "Annual days?")).toEqual({
        kind: "NOT_SIGNED_IN",
      });
      expect(read).not.toHaveBeenCalled();
    },
  );

  it.each(["employee-2", "manager-1", "", undefined])(
    "FR-006: refuses a box opened for %j",
    async (boxUserId) => {
      expect(await ask("Annual days?", { boxUserId })).toEqual({
        kind: "USER_SWITCHED",
      });
      expect(read).not.toHaveBeenCalled();
    },
  );
});
