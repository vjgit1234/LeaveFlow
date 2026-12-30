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
import { answerQuestion } from "@/application/balance-questions/answer-question";
import { submitRequest } from "@/application/leave-requests/submit-request";
import { isFromAnotherSite } from "@/application/sign-in/requests";
import { findPersonByToken, startSession } from "@/application/sign-in/session";
import { signOut } from "@/application/sign-in/sign-out";
import { POST as signOutAddress } from "@/app/sign-out/route";
import { startFakeReader } from "./balance-question-helpers";
import { requestForm, TODAY } from "./leave-request-helpers";
import { addToList, NOW } from "./sign-in-helpers";
import { createTestDatabase, type TestDatabase } from "./test-database";

describe("signing out", () => {
  let db: TestDatabase;
  let erinId: string;
  let finnId: string;

  beforeAll(async () => {
    db = await createTestDatabase();
  });
  afterAll(async () => {
    await db?.cleanup();
  });
  afterEach(() => {
    vi.unstubAllEnvs();
  });
  beforeEach(async () => {
    await db.prisma.signInEvent.deleteMany();
    await db.prisma.session.deleteMany();
    await db.prisma.person.deleteMany();
    erinId = (await addToList(db.prisma, "erin@example.com", "Erin")).id;
    finnId = (await addToList(db.prisma, "finn@example.com", "Finn")).id;
  });

  const signIn = (id: string) =>
    startSession(db.prisma, { id, email: "someone@example.com" }, NOW);
  const find = (token: string) =>
    findPersonByToken({ db: db.prisma, token, now: NOW });

  it("AS-3.1, AS-3.3: ends the sign-in everywhere, also for a copied cookie", async () => {
    const token = await signIn(erinId);
    const elsewhere = await signIn(erinId);
    await signOut({ prisma: db.prisma, token, now: NOW });
    expect(await find(token)).toBeNull();
    // A sign-in in another browser is not affected.
    expect(await find(elsewhere)).toMatchObject({ id: erinId });
  });

  it("can be repeated, and is recorded once", async () => {
    const token = await signIn(erinId);
    for (const code of [token, token, "unknown", undefined]) {
      await signOut({ prisma: db.prisma, token: code, now: NOW });
    }
    expect(await db.prisma.signInEvent.count()).toBe(1);
  });

  it("AS-3.4: refuses a form and a question of the person before", async () => {
    await signOut({ prisma: db.prisma, token: await signIn(erinId), now: NOW });
    const user = await find(await signIn(finnId));
    const reader = await startFakeReader();
    expect(
      await submitRequest({
        prisma: db.prisma,
        user,
        form: requestForm(erinId),
        today: TODAY,
      }),
    ).toEqual({ ok: false, problems: [{ kind: "USER_SWITCHED" }] });
    expect(
      await answerQuestion({
        prisma: db.prisma,
        user,
        body: { question: "All?", earlierQuestions: [], boxUserId: erinId },
        readQuestion: reader.read,
      }),
    ).toEqual({ kind: "USER_SWITCHED" });
    expect(await db.prisma.leaveRequest.count()).toBe(0);
    expect(reader.requests).toEqual([]);
    await reader.stop();
  });

  const request = (headers: Record<string, string>) =>
    new Request("http://localhost:3000/sign-out", {
      method: "POST",
      headers: { host: "localhost:3000", ...headers },
    });

  it.each([
    [{ "sec-fetch-site": "same-origin", origin: "http://localhost:3000" }],
    [{ "sec-fetch-site": "none" }],
    [{ origin: "http://localhost:3000" }],
    [{}],
  ])("R5: accepts a request from LeaveFlow itself: %j", (headers) => {
    expect(isFromAnotherSite(request(headers))).toBe(false);
  });

  it.each([
    [{ "sec-fetch-site": "cross-site" }],
    [{ "sec-fetch-site": "same-site" }],
    [{ origin: "https://example.com" }],
    [{ origin: "http://localhost:4000" }],
    [{ origin: "null" }],
  ])("R5: refuses a request from another website: %j", async (headers) => {
    expect((await signOutAddress(request(headers))).status).toBe(403);
  });

  // A reverse proxy can replace the Host header with its own.
  const LEAVEFLOW = "https://leaveflow.example.com";

  it.each([
    [{ "sec-fetch-site": "same-origin", origin: LEAVEFLOW }],
    [{ origin: LEAVEFLOW }],
  ])("R5: accepts LeaveFlow itself behind a proxy: %j", (headers) => {
    vi.stubEnv("LEAVEFLOW_URL", LEAVEFLOW);
    expect(isFromAnotherSite(request(headers))).toBe(false);
  });

  it.each([
    [{ "sec-fetch-site": "cross-site", origin: LEAVEFLOW }],
    [{ origin: "https://example.com" }],
    [{ origin: "http://localhost:3000" }],
    [{ origin: "null" }],
  ])("R5: refuses another website behind a proxy: %j", (headers) => {
    vi.stubEnv("LEAVEFLOW_URL", LEAVEFLOW);
    expect(isFromAnotherSite(request(headers))).toBe(true);
  });
});
