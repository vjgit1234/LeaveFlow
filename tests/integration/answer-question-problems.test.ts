import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import type { PrismaClient } from "@/generated/prisma/client";
import {
  askAs,
  FAILURES,
  reading,
  startFakeReader,
} from "./balance-question-helpers";
import { recordAs } from "./leave-request-helpers";
import { createTestDatabase, type TestDatabase } from "./test-database";

/** After one full day of Annual leave. */
const ownBalances = [
  { leaveType: "ANNUAL", halfDays: 28 },
  { leaveType: "SICK", halfDays: 20 },
  { leaveType: "UNPAID", halfDays: 20 },
];

describe("questions that cannot be answered", () => {
  let db: TestDatabase;
  let ai: Awaited<ReturnType<typeof startFakeReader>>;

  beforeAll(async () => {
    db = await createTestDatabase();
    ai = await startFakeReader();
    await recordAs(db.prisma, "employee-1");
  });
  afterAll(async () => {
    await ai?.stop();
    await db?.cleanup();
  });
  beforeEach(() => {
    ai.requests.length = 0;
    vi.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  const ask = (question: string, prisma = db.prisma) =>
    askAs(prisma, ai.read, "employee-1", question);

  it("AS-2.1: an unrelated question gets own balances apart from an answer", async () => {
    ai.answerWith({ reading: reading({ asksSomethingElse: true }) });
    expect(await ask("What is the weather tomorrow?")).toEqual({
      kind: "CANNOT_ANSWER",
      unanswered: ["SOMETHING_ELSE"],
      ownBalances,
    });
  });

  it("AS-2.2: a question without meaning gets own balances", async () => {
    ai.answerWith({ reading: reading() });
    expect(await ask("asdf qwerty")).toEqual({
      kind: "NOT_UNDERSTOOD",
      ownBalances,
    });
  });

  it("a question that the AI service declines is not answered", async () => {
    ai.answerWith({ failure: "DECLINED" });
    expect(await ask("Declined question")).toEqual({
      kind: "CANNOT_ANSWER",
      unanswered: ["SOMETHING_ELSE"],
      ownBalances,
    });
  });

  // Equality also shows that no internal details are passed on.
  it.each([...FAILURES, ["no response", { failure: "SILENT" }] as const])(
    "AS-2.4: a system problem gets own balances: %s",
    async (_name, answer) => {
      ai.answerWith(answer);
      expect(await ask("How many annual days?")).toEqual({
        kind: "SYSTEM_PROBLEM",
        ownBalances,
      });
    },
    10_000,
  );

  it("FR-014: shows no numbers and sends nothing if balances cannot be read", async () => {
    const broken = {
      leaveRequest: {
        findMany: () => Promise.reject(new Error("Fictional internal detail")),
      },
    } as unknown as PrismaClient;
    expect(await ask("How many annual days?", broken)).toEqual({
      kind: "SYSTEM_PROBLEM",
      ownBalances: null,
    });
    expect(ai.requests).toHaveLength(0);
  });
});
