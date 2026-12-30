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
import { finishSignIn } from "@/application/sign-in/finish-sign-in";
import { findPersonByToken } from "@/application/sign-in/session";
import { startSignIn } from "@/application/sign-in/start-sign-in";
import { createGoogleSignIn, getGoogleSignIn } from "@/data/google";
import {
  addToList,
  chooseAtGoogle,
  LEAVEFLOW_URL,
  NOW,
  signInWith,
  start,
  startFakeSignIn,
  withoutTable,
} from "./sign-in-helpers";
import { createTestDatabase, type TestDatabase } from "./test-database";

const ERIN = "erin@example.com";

describe("refusing a sign-in", () => {
  let db: TestDatabase;
  let service: Awaited<ReturnType<typeof startFakeSignIn>>;
  const log = vi.spyOn(console, "error");

  beforeAll(async () => {
    [db, service] = await Promise.all([
      createTestDatabase(),
      startFakeSignIn(),
    ]);
  });
  afterAll(async () => {
    await service?.fake.stop();
    await db?.cleanup();
  });
  beforeEach(async () => {
    log.mockReset();
    service.fake.changeReplies({});
    await db.prisma.signInEvent.deleteMany();
    await db.prisma.session.deleteMany();
    await db.prisma.person.deleteMany();
    await addToList(db.prisma, ERIN, "Erin Fictional");
  });
  afterEach(async () => {
    vi.unstubAllEnvs();
    // In no case is anyone signed in, or an address or detail revealed.
    expect(await db.prisma.session.count()).toBe(0);
    const logged = JSON.stringify(log.mock.calls);
    expect(logged).not.toContain("@");
    expect(logged).not.toContain("Fake internal detail");
    expect(logged).not.toContain("fake-secret");
  });

  const kinds = async () =>
    (await db.prisma.signInEvent.findMany()).map(({ kind }) => kind);
  const finish = (
    started: string | undefined,
    parameters: URLSearchParams,
    now = NOW,
  ) =>
    finishSignIn({
      prisma: db.prisma,
      google: service.google,
      started,
      parameters,
      now,
    });

  it("AS-2.3: gives an account that is not on the list no access", async () => {
    const choice = { account: "stranger@example.com" };
    expect(
      await signInWith(db.prisma, service.google, choice, "/requests"),
    ).toEqual({ ok: false, problem: "no-access", next: "/requests" });
  });

  it("AS-2.3: answers alike for unknown, removed and unconfirmed addresses", async () => {
    const removed = await addToList(db.prisma, "gone@example.com", "Gone");
    await db.prisma.person.update({
      where: { id: removed.id },
      data: { removedAt: NOW },
    });
    const refusals = [];
    const choices: Record<string, string>[] = [
      { account: "stranger@example.com" },
      { account: "gone@example.com" },
      { account: ERIN, unconfirmed: "yes" },
    ];
    for (const choice of choices) {
      refusals.push(
        await signInWith(db.prisma, service.google, choice, "/requests"),
      );
    }
    expect(refusals[1]).toEqual(refusals[0]);
    expect(refusals[2]).toEqual(refusals[0]);
    expect((await kinds()).sort()).toEqual([
      "EMAIL_NOT_CONFIRMED",
      "NOT_LISTED",
      "NOT_LISTED",
    ]);
  });

  it("refuses everyone while the list is empty", async () => {
    await db.prisma.person.deleteMany();
    expect(
      await signInWith(db.prisma, service.google, { account: ERIN }),
    ).toMatchObject({ ok: false, problem: "no-access" });
  });

  it("AS-2.4: says so when the person cancels", async () => {
    const choice = { error: "access_denied" };
    expect(
      await signInWith(db.prisma, service.google, choice, "/requests"),
    ).toEqual({ ok: false, problem: "cancelled", next: "/requests" });
    expect(await kinds()).toEqual([]);
  });

  it("AS-2.4: says so when Google reports a problem", async () => {
    expect(
      await signInWith(db.prisma, service.google, { error: "server_error" }),
    ).toMatchObject({ ok: false, problem: "failed" });
    expect(await kinds()).toEqual(["FAILED"]);
  });

  it.each([
    ["wrong nonce", { nonce: "other" }],
    ["wrong issuer", { issuer: "https://example.com" }],
    ["meant for another application", { audience: "other-client" }],
    ["expired", { expired: true }],
    ["signed by someone else", { foreignSignature: true }],
    ["without an address", { withoutEmail: true }],
    ["refused code", { tokenError: true }],
  ])(
    "R1: does not accept a reply that is wrong: %s",
    async (_name, changes) => {
      service.fake.changeReplies(changes);
      expect(
        await signInWith(db.prisma, service.google, { account: ERIN }),
      ).toMatchObject({ ok: false, problem: "failed" });
      expect(await kinds()).toEqual(["FAILED"]);
    },
  );

  it("R5: does not accept a reply that this browser did not ask for", async () => {
    const { url, started } = await start(service.google);
    const parameters = await chooseAtGoogle(url, { account: ERIN });
    const other = await start(service.google);

    const failed = { ok: false, problem: "failed", next: "/" };
    expect(await finish(undefined, parameters)).toEqual(failed);
    expect(await finish("not JSON", parameters)).toEqual(failed);
    expect(await finish("{}", parameters)).toEqual(failed);
    expect(await finish(other.started, parameters)).toEqual(failed);
    const withoutState = new URLSearchParams(parameters);
    withoutState.delete("state");
    expect(await finish(started, withoutState)).toEqual(failed);
    // Not recorded, so that nobody can fill the record this way.
    expect(await kinds()).toEqual([]);
  });

  it("R5: does not accept a code from another browser's sign-in", async () => {
    const theirs = await start(service.google);
    const code = (await chooseAtGoogle(theirs.url, { account: ERIN })).get(
      "code",
    );
    const mine = await start(service.google);
    const parameters = new URLSearchParams({
      code: code ?? "",
      state: JSON.parse(mine.started).state,
    });
    expect(await finish(mine.started, parameters)).toMatchObject({
      ok: false,
      problem: "failed",
    });
  });

  it("R5: does not accept the same reply twice", async () => {
    const { url, started } = await start(service.google);
    const parameters = await chooseAtGoogle(url, { account: ERIN });
    expect(await finish(started, parameters)).toMatchObject({ ok: true });
    await db.prisma.session.deleteMany();
    expect(await finish(started, parameters)).toMatchObject({
      ok: false,
      problem: "failed",
    });
  });

  it("R5: does not accept a reply more than 10 minutes after the start", async () => {
    const { url, started } = await start(service.google);
    const parameters = await chooseAtGoogle(url, { account: ERIN });
    const minutesLater = (minutes: number, ms = 0) =>
      new Date(NOW.getTime() + minutes * 60_000 + ms);
    expect(
      await finish(started, parameters, minutesLater(10, 1)),
    ).toMatchObject({ ok: false, problem: "failed" });
    // Just in time.
    expect(await finish(started, parameters, minutesLater(10))).toMatchObject({
      ok: true,
    });
    await db.prisma.session.deleteMany();
  });

  it("says so when Google cannot be reached, while signed-in people continue", async () => {
    const token = await signInWith(db.prisma, service.google, {
      account: ERIN,
    }).then((result) => (result.ok ? result.token : undefined));
    const unreachable = createGoogleSignIn({
      clientId: "fake-client",
      clientSecret: "fake-secret-for-tests",
      leaveFlowUrl: LEAVEFLOW_URL,
      testIssuer: "http://127.0.0.1:9",
    });
    expect(
      await startSignIn({ google: unreachable, next: "/", now: NOW }),
    ).toEqual({ ok: false });
    expect(
      await findPersonByToken({ db: db.prisma, token, now: NOW }),
    ).toMatchObject({ name: "Erin Fictional" });
    await db.prisma.session.deleteMany();
  });

  it("R10: is not available when a setting is missing", async () => {
    vi.stubEnv("GOOGLE_CLIENT_ID", "fake-client");
    vi.stubEnv("GOOGLE_CLIENT_SECRET", "");
    vi.stubEnv("LEAVEFLOW_URL", LEAVEFLOW_URL);
    expect(getGoogleSignIn()).toBeNull();
    expect(await startSignIn({ google: null, next: "/", now: NOW })).toEqual({
      ok: false,
    });
  });

  it("R8: ignores the fake Google in production", async () => {
    vi.stubEnv("NODE_ENV", "production");
    const contacted: string[] = [];
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockImplementation(async (input) => {
        contacted.push(String(input instanceof Request ? input.url : input));
        throw new Error("No network in this test");
      });
    const google = createGoogleSignIn({
      clientId: "fake-client",
      clientSecret: "fake-secret-for-tests",
      leaveFlowUrl: LEAVEFLOW_URL,
      testIssuer: service.fake.url,
    });
    expect(await startSignIn({ google, next: "/", now: NOW })).toEqual({
      ok: false,
    });
    fetchSpy.mockRestore();
    expect(contacted).toEqual([
      "https://accounts.google.com/.well-known/openid-configuration",
    ]);
  });

  it("refuses when the list cannot be read", async () => {
    const { url, started } = await start(service.google);
    const parameters = await chooseAtGoogle(url, { account: ERIN });
    expect(
      await withoutTable(db.prisma, "Person", () =>
        finishSignIn({
          prisma: db.prisma,
          google: service.google,
          started,
          parameters,
          now: NOW,
        }),
      ),
    ).toEqual({ ok: false, problem: "failed", next: "/" });
    expect(await db.prisma.session.count()).toBe(0);
  });
});
