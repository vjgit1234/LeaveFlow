import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { answerQuestion } from "@/application/balance-questions/answer-question";
import { listOwnRequests } from "@/application/leave-requests/list-own-requests";
import { listTeamRequests } from "@/application/leave-requests/list-team-requests";
import { submitRequest } from "@/application/leave-requests/submit-request";
import type { Person } from "@/application/people/person";
import { findStandInUser } from "@/application/stand-in-users";
import { reading } from "./balance-question-helpers";
import { recordAs, requestForm, TODAY } from "./leave-request-helpers";
import { addToList } from "./sign-in-helpers";
import { createTestDatabase, type TestDatabase } from "./test-database";

describe("requests and balances of listed people", () => {
  let db: TestDatabase;
  let erin: Person;
  let finn: Person;
  let max: Person;
  let mia: Person;

  beforeAll(async () => {
    db = await createTestDatabase();
  });
  afterAll(async () => {
    await db?.cleanup();
  });
  beforeEach(async () => {
    await db.prisma.leaveRequest.deleteMany();
    await db.prisma.person.deleteMany();
    const add = (name: string, role: Person["role"]) =>
      addToList(db.prisma, `${name}@example.com`.toLowerCase(), name, role);
    erin = await add("Erin", "EMPLOYEE");
    finn = await add("Finn", "EMPLOYEE");
    max = await add("Max", "MANAGER");
    mia = await add("Mia", "MANAGER");
  });

  async function submit(user: Person, startDate: string, reason = "") {
    const form = requestForm(user.id, {
      startDate,
      endDate: startDate,
      reason,
    });
    const result = await submitRequest({
      prisma: db.prisma,
      user,
      form,
      today: TODAY,
    });
    expect(result.ok).toBe(true);
  }
  const ownDates = async (user: Person) => {
    const result = await listOwnRequests({ prisma: db.prisma, user });
    return result.ok && result.requests.map((request) => request.startDate);
  };
  const team = (user: Person | null) =>
    listTeamRequests({ prisma: db.prisma, user });
  const teamNames = async (user: Person | null) => {
    const result = await team(user);
    return (
      result.ok && result.requests.map((request) => request.employeeName).sort()
    );
  };
  const balances = async (user: Person) => {
    const reply = await answerQuestion({
      prisma: db.prisma,
      user,
      body: { question: "All?", earlierQuestions: [], boxUserId: user.id },
      readQuestion: async () =>
        reading({ ownBalanceTypes: ["ANNUAL", "SICK", "UNPAID"] }),
    });
    return (
      reply.kind === "ANSWER" && reply.balances.map(({ halfDays }) => halfDays)
    );
  };

  it("AS-1.2, AS-1.3, AS-1.9: everyone has their own requests and balances", async () => {
    expect(await balances(erin)).toEqual([30, 20, 20]);
    await submit(erin, "2027-03-08");
    await submit(finn, "2027-03-09");
    expect(await ownDates(erin)).toEqual(["2027-03-08"]);
    expect(await ownDates(finn)).toEqual(["2027-03-09"]);
    expect(await balances(erin)).toEqual([28, 20, 20]);
    expect(await balances(max)).toEqual([30, 20, 20]);
    expect(await db.prisma.leaveRequest.count()).toBe(2);
  });

  it("AS-1.4: refuses an employee", async () => {
    await submit(finn, "2027-03-08");
    expect(await team(erin)).toEqual({ ok: false, problem: "NOT_MANAGER" });
  });

  it("AS-1.5, AS-1.8: shows every manager all employees' requests, without reasons and without other managers'", async () => {
    await submit(erin, "2027-03-08", "Private words");
    await submit(finn, "2027-03-09");
    await submit(max, "2027-03-10");
    await submit(mia, "2027-03-11");
    for (const manager of [max, mia]) {
      expect(await teamNames(manager)).toEqual(["Erin", "Finn"]);
      const text = JSON.stringify(await team(manager));
      expect(text).not.toContain("Private words");
      expect(text).not.toContain("reason");
    }
  });

  it("AS-2.7, FR-012: still shows the requests of a removed employee", async () => {
    await submit(erin, "2027-03-08");
    await db.prisma.person.update({
      where: { id: erin.id },
      data: { removedAt: new Date() },
    });
    expect(await teamNames(max)).toEqual(["Erin"]);
  });

  it("reading 4: goes by the current role of a person", async () => {
    await submit(erin, "2027-03-08");
    await db.prisma.person.update({
      where: { id: erin.id },
      data: { role: "MANAGER" },
    });
    expect(await teamNames(max)).toEqual([]);
  });

  it("R8: never mixes listed people with stand-in users", async () => {
    await submit(erin, "2027-03-08");
    await recordAs(db.prisma, "employee-1");
    expect(await teamNames(max)).toEqual(["Erin"]);
    expect(await teamNames(findStandInUser("manager-1"))).toEqual([
      "Avery Example",
    ]);
  });
});
