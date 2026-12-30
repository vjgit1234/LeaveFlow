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
import { findPersonByToken, startSession } from "@/application/sign-in/session";
import { finishSignIn } from "@/application/sign-in/finish-sign-in";
import { startedCookie } from "@/application/sign-in/start-sign-in";
import {
  addToList,
  chooseAtGoogle,
  LEAVEFLOW_URL,
  NOW,
  signInWith,
  start,
  startFakeSignIn,
} from "./sign-in-helpers";
import { createTestDatabase, type TestDatabase } from "./test-database";

describe("signing in with Google", () => {
  let db: TestDatabase;
  let service: Awaited<ReturnType<typeof startFakeSignIn>>;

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
    await db.prisma.session.deleteMany();
    await db.prisma.person.deleteMany();
  });
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("FR-015: asks Google only for the email address", async () => {
    const { url } = await start(service.google);
    const asked = new URL(url);
    expect(asked.origin).toBe(service.fake.url);
    const { state, nonce, code_challenge, ...rest } = Object.fromEntries(
      asked.searchParams,
    );
    expect(rest).toEqual({
      client_id: "fake-client",
      redirect_uri: `${LEAVEFLOW_URL}/sign-in/google/callback`,
      response_type: "code",
      scope: "openid email",
      prompt: "select_account",
      code_challenge_method: "S256",
    });
    for (const secret of [state, nonce, code_challenge]) {
      expect(secret.length).toBeGreaterThanOrEqual(43);
    }
    const again = new URL((await start(service.google)).url).searchParams;
    expect(again.get("state")).not.toBe(state);
    expect(again.get("nonce")).not.toBe(nonce);
  });

  it("AS-1.1: signs in a listed person, with the name from the list", async () => {
    const { id } = await addToList(
      db.prisma,
      "erin@example.com",
      "Erin Fictional",
    );
    const result = await signInWith(db.prisma, service.google, {
      account: "erin@example.com",
    });
    if (!result.ok) {
      throw new Error(result.problem);
    }
    expect(
      await findPersonByToken({
        db: db.prisma,
        token: result.token,
        now: NOW,
      }),
    ).toEqual({ id, name: "Erin Fictional", role: "EMPLOYEE" });
    expect(await db.prisma.session.findMany()).toEqual([
      expect.objectContaining({
        personId: id,
        expiresAt: new Date("2027-03-02T00:00:00.000Z"),
      }),
    ]);
  });

  it("FR-008: ends the sign-in that a new one replaces, and no other", async () => {
    const erin = await addToList(db.prisma, "erin@example.com", "Erin");
    const finn = await addToList(db.prisma, "finn@example.com", "Finn");
    const replaced = await startSession(db.prisma, erin, NOW);
    const elsewhere = await startSession(db.prisma, erin, NOW);
    const find = (token: string) =>
      findPersonByToken({ db: db.prisma, token, now: NOW });
    const finish = async (account: string) => {
      const { url, started } = await start(service.google);
      return finishSignIn({
        prisma: db.prisma,
        google: service.google,
        started,
        parameters: await chooseAtGoogle(url, { account }),
        replacedToken: replaced,
        now: NOW,
      });
    };

    // A refused sign-in replaces nothing.
    expect(await finish("stranger@example.com")).toMatchObject({ ok: false });
    expect(await find(replaced)).toMatchObject({ id: erin.id });

    const result = await finish("finn@example.com");
    if (!result.ok) {
      throw new Error(result.problem);
    }
    expect(await find(replaced)).toBeNull();
    expect(await find(elsewhere)).toMatchObject({ id: erin.id });
    expect(await find(result.token)).toMatchObject({ id: finn.id });
  });

  it("FR-002: ignores capital letters in the address", async () => {
    await addToList(db.prisma, "erin@example.com", "Erin Fictional");
    expect(
      await signInWith(db.prisma, service.google, {
        account: "Erin@Example.COM",
      }),
    ).toMatchObject({ ok: true });
  });

  it.each([
    ["/requests/new", "/requests/new"],
    ["https://example.com", "/"],
    [undefined, "/"],
  ])("AS-1.6: for the page %j, opens %s", async (wanted, opened) => {
    await addToList(db.prisma, "erin@example.com", "Erin Fictional");
    const choice = { account: "erin@example.com" };
    expect(
      await signInWith(db.prisma, service.google, choice, wanted),
    ).toMatchObject({ ok: true, next: opened });
  });

  it("R5: checks the page again when Google's reply arrives", async () => {
    await addToList(db.prisma, "erin@example.com", "Erin Fictional");
    const { url, started } = await start(service.google, "/requests");
    const parameters = await chooseAtGoogle(url, {
      account: "erin@example.com",
    });
    const changed = { ...JSON.parse(started), next: "//example.com" };
    expect(
      await finishSignIn({
        prisma: db.prisma,
        google: service.google,
        started: JSON.stringify(changed),
        parameters,
        now: NOW,
      }),
    ).toMatchObject({ ok: true, next: "/" });
  });

  it.each([
    ["http://localhost:3000", false],
    ["https://leaveflow.example.com", true],
  ])("R5: protects the cookie of a start at %s", (address, secure) => {
    vi.stubEnv("LEAVEFLOW_URL", address);
    expect(startedCookie("{}")).toEqual({
      name: "leaveflow_sign_in",
      value: "{}",
      httpOnly: true,
      sameSite: "lax",
      secure,
      path: "/sign-in",
      maxAge: 600,
    });
  });
});
