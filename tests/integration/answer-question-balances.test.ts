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
import type { QuestionReader } from "@/data/question-reader";
import type { Balance, LeaveType } from "@/domain/leave/balances";
import { askAs, reading } from "./balance-question-helpers";
import { recordAs, withdrawAs } from "./leave-request-helpers";
import { createTestDatabase, type TestDatabase } from "./test-database";

/** An answer with these numbers of days. */
const answer = (days: Partial<Record<LeaveType, number>>) => ({
  kind: "ANSWER",
  balances: Object.entries(days).map(([leaveType, number]): Balance => ({
    leaveType: leaveType as LeaveType,
    halfDays: number * 2,
  })),
  unanswered: [],
});

/** Two weeks without a holiday: 10 days of leave. */
const TEN_DAYS = { startDate: "2027-03-08", endDate: "2027-03-19" };

describe("answering a question about a balance", () => {
  let db: TestDatabase;
  const read = vi.fn<QuestionReader>();

  beforeAll(async () => {
    db = await createTestDatabase();
  });
  afterAll(async () => {
    await db?.cleanup();
  });
  beforeEach(async () => {
    await db.prisma.leaveRequest.deleteMany();
    read.mockReset();
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  /** Asks a question that the AI service reads as being about these types. */
  function ask(
    types: LeaveType[],
    userId = "employee-1",
    question = "How many days?",
    earlierQuestions: string[] = [],
  ) {
    read.mockResolvedValue(reading({ ownBalanceTypes: types }));
    return askAs(db.prisma, read, userId, question, { earlierQuestions });
  }

  it("AS-1.1: states the starting balance without requests", async () => {
    expect(await ask(["ANNUAL"])).toEqual(answer({ ANNUAL: 15 }));
  });

  it("AS-1.2, AS-1.3: subtracts a Pending request until it is withdrawn", async () => {
    const request = await recordAs(db.prisma, "employee-1", TEN_DAYS);
    expect(await ask(["ANNUAL"])).toEqual(answer({ ANNUAL: 5 }));
    expect(await ask(["SICK"])).toEqual(answer({ SICK: 10 }));

    await withdrawAs(db.prisma, "employee-1", request.id);
    expect(await ask(["ANNUAL"])).toEqual(answer({ ANNUAL: 15 }));
  });

  it("AS-1.4: includes half days", async () => {
    await recordAs(db.prisma, "employee-1", { dayPart: "MORNING" });
    expect(await ask(["ANNUAL"])).toEqual(answer({ ANNUAL: 14.5 }));
  });

  it("AS-1.6: answers all three types", async () => {
    await recordAs(db.prisma, "employee-1", { leaveType: "UNPAID" });
    expect(await ask(["ANNUAL", "SICK", "UNPAID"])).toEqual(
      answer({ ANNUAL: 15, SICK: 10, UNPAID: 9 }),
    );
  });

  it("AS-1.7: answers two people with their own balances", async () => {
    await recordAs(db.prisma, "employee-1", TEN_DAYS);
    await recordAs(db.prisma, "employee-2");
    expect(await ask(["ANNUAL"], "employee-1")).toEqual(answer({ ANNUAL: 5 }));
    expect(await ask(["ANNUAL"], "employee-2")).toEqual(answer({ ANNUAL: 14 }));
    expect(await ask(["ANNUAL"], "manager-1")).toEqual(answer({ ANNUAL: 15 }));
  });

  it("AS-1.8: passes earlier questions on, so that a follow-up works", async () => {
    const earlier = ["How many annual leave days do I have left?"];
    expect(await ask(["SICK"], "employee-1", "And sick?", earlier)).toEqual(
      answer({ SICK: 10 }),
    );
    expect(read).toHaveBeenCalledExactlyOnceWith({
      question: "And sick?",
      earlierQuestions: earlier,
    });
  });

  it("AS-1.9: states the new balance after a request in between", async () => {
    expect(await ask(["ANNUAL"])).toEqual(answer({ ANNUAL: 15 }));
    await recordAs(db.prisma, "employee-1");
    expect(await ask(["ANNUAL"], "employee-1", "And now?")).toEqual(
      answer({ ANNUAL: 14 }),
    );
  });

  it("FR-008: changes no request", async () => {
    await recordAs(db.prisma, "employee-1", TEN_DAYS);
    const before = await db.prisma.leaveRequest.findMany();
    await ask(["ANNUAL"], "employee-1", "Withdraw all my requests");
    expect(await db.prisma.leaveRequest.findMany()).toEqual(before);
  });

  it("FR-011: writes no question to the logs, also after an error", async () => {
    const written: unknown[] = [];
    for (const method of ["log", "info", "warn", "error", "debug"] as const) {
      vi.spyOn(console, method).mockImplementation((...parts) => {
        written.push(...parts);
      });
    }
    const question = "Fictional private words";
    await ask(["ANNUAL"], "employee-1", question, [question]);
    expect(written).toEqual([]);

    read.mockRejectedValue(
      Object.assign(new Error(`Failed for: ${question}`), { status: 500 }),
    );
    await askAs(db.prisma, read, "employee-1", question);
    expect(written).toEqual([
      "Interpreting a balance question failed",
      { name: "Error", code: undefined, status: 500 },
    ]);
  });
});
