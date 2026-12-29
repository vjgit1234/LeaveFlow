import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { answerQuestion } from "@/application/balance-questions/answer-question";
import {
  changeRequest,
  getOwnRequest,
} from "@/application/leave-requests/change-request";
import { listOwnRequests } from "@/application/leave-requests/list-own-requests";
import { listTeamRequests } from "@/application/leave-requests/list-team-requests";
import { submitRequest } from "@/application/leave-requests/submit-request";
import { withdrawRequest } from "@/application/leave-requests/withdraw-request";
import { startFakeReader } from "./balance-question-helpers";
import { recordAs, requestForm, TODAY } from "./leave-request-helpers";
import { createTestDatabase, type TestDatabase } from "./test-database";

describe("without signing in (AS-2.2, FR-001, SC-001)", () => {
  let db: TestDatabase;
  let reader: Awaited<ReturnType<typeof startFakeReader>>;

  beforeAll(async () => {
    [db, reader] = await Promise.all([createTestDatabase(), startFakeReader()]);
  });
  afterAll(async () => {
    await reader?.stop();
    await db?.cleanup();
  });

  it("refuses everything, and records, changes and sends nothing", async () => {
    const { prisma } = db;
    // Someone else's request, with everything that the browser could claim.
    const { id, version } = await recordAs(prisma, "employee-1");
    const before = await prisma.leaveRequest.findMany();
    const claims = { requestId: id, version: String(version) };
    const form = () => requestForm("employee-1", claims);
    const nobody = { prisma, user: null };

    const refused = { ok: false, problems: [{ kind: "NOT_SIGNED_IN" }] };
    expect(
      await submitRequest({ ...nobody, form: form(), today: TODAY }),
    ).toEqual(refused);
    expect(
      await changeRequest({ ...nobody, form: form(), today: TODAY }),
    ).toEqual(refused);
    expect(await withdrawRequest({ ...nobody, form: form() })).toEqual(refused);
    expect(await getOwnRequest({ ...nobody, id })).toEqual(refused);
    const notShown = { ok: false, problem: "NOT_SIGNED_IN" };
    expect(await listOwnRequests(nobody)).toEqual(notShown);
    expect(await listTeamRequests(nobody)).toEqual(notShown);
    expect(
      await answerQuestion({
        ...nobody,
        body: {
          question: "Annual days?",
          earlierQuestions: [],
          boxUserId: "employee-1",
        },
        readQuestion: reader.read,
      }),
    ).toEqual({ kind: "NOT_SIGNED_IN" });

    expect(await prisma.leaveRequest.findMany()).toEqual(before);
    expect(reader.requests).toEqual([]);
  });
});
