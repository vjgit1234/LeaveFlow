import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { cleanUp } from "@/application/sign-in/clean-up";
import { finishSignIn } from "@/application/sign-in/finish-sign-in";
import { readRecord } from "@/application/sign-in/record";
import { startSession } from "@/application/sign-in/session";
import { signOut } from "@/application/sign-in/sign-out";
import { runCommand } from "./run-command";
import {
  addToList,
  chooseAtGoogle,
  NOW,
  signInWith,
  start,
  startFakeSignIn,
  withoutTable,
} from "./sign-in-helpers";
import { createTestDatabase, type TestDatabase } from "./test-database";

const ERIN = "erin@example.com";
const DAY = 24 * 60 * 60 * 1000;

describe("the record of sign-ins (FR-013)", () => {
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
    service.fake.changeReplies({});
    await db.prisma.signInEvent.deleteMany();
    await db.prisma.session.deleteMany();
    await db.prisma.person.deleteMany();
    await addToList(db.prisma, ERIN, "Erin Fictional");
  });

  const signIn = (choice: Record<string, string>) =>
    signInWith(db.prisma, service.google, choice);
  const later = (ms: number) => new Date(NOW.getTime() + ms);
  const record = (now = NOW) => readRecord(db.prisma, now);

  it("AS-2.8: has sign-ins, refusals and sign-outs with time and address", async () => {
    const result = await signIn({ account: "Erin@Example.com" });
    if (!result.ok) {
      throw new Error(result.problem);
    }
    await signIn({ account: "stranger@example.com" });
    await signIn({ account: ERIN, unconfirmed: "yes" });
    await signIn({ error: "server_error" });
    await signOut({
      prisma: db.prisma,
      token: result.token,
      now: later(1_000),
    });

    const events = await record(later(1_000));
    expect(events).toHaveLength(5);
    expect(events).toEqual(
      expect.arrayContaining([
        { kind: "SIGNED_IN", email: ERIN, at: NOW },
        { kind: "NOT_LISTED", email: "stranger@example.com", at: NOW },
        { kind: "EMAIL_NOT_CONFIRMED", email: ERIN, at: NOW },
        { kind: "FAILED", email: null, at: NOW },
        { kind: "SIGNED_OUT", email: ERIN, at: later(1_000) },
      ]),
    );
  });

  it("reading 2: has no entry for cancelling, for a sign-in that ended by itself, or for stand-in users", async () => {
    await signIn({ error: "access_denied" });
    const standIn = { id: "employee-1", email: null };
    const erin = { id: "some-id", email: ERIN };
    for (const [person, now] of [
      [standIn, later(1)],
      [erin, later(DAY / 2)],
    ] as const) {
      const token = await startSession(db.prisma, person, NOW);
      await signOut({ prisma: db.prisma, token, now });
    }
    expect(await record(later(DAY))).toEqual([]);
    expect(await db.prisma.session.count()).toBe(0);
  });

  it("R9: signs nobody in if the sign-in cannot be recorded", async () => {
    const { url, started } = await start(service.google);
    const parameters = await chooseAtGoogle(url, { account: ERIN });
    expect(
      await withoutTable(db.prisma, "SignInEvent", () =>
        finishSignIn({
          prisma: db.prisma,
          google: service.google,
          started,
          parameters,
          now: NOW,
        }),
      ),
    ).toMatchObject({ ok: false, problem: "failed" });
    expect(await db.prisma.session.count()).toBe(0);
  });

  it("AS-2.9: deletes entries after 90 days, and ended sessions", async () => {
    const at = (age: number) => new Date(NOW.getTime() - age);
    await db.prisma.signInEvent.createMany({
      data: [
        { kind: "FAILED", email: "old@example.com", at: at(90 * DAY + 1) },
        { kind: "FAILED", email: "kept@example.com", at: at(90 * DAY) },
        { kind: "FAILED", email: "new@example.com", at: at(0) },
      ],
    });
    await db.prisma.session.createMany({
      data: [
        { tokenHash: "ended", personId: "x", expiresAt: NOW },
        { tokenHash: "valid", personId: "x", expiresAt: later(1) },
      ],
    });
    // Never shown, even before the clean-up.
    const shown = (await record()).map(({ email }) => email);
    expect(shown).toEqual(["kept@example.com", "new@example.com"]);

    await cleanUp(db.prisma, NOW);
    const kept = await db.prisma.signInEvent.findMany({
      orderBy: { at: "asc" },
    });
    expect(kept.map(({ email }) => email)).toEqual(shown);
    expect(await db.prisma.session.findMany()).toEqual([
      expect.objectContaining({ tokenHash: "valid" }),
    ]);
  });

  it(
    "AS-2.8: is shown by the administrator's command",
    { timeout: 30_000 },
    async () => {
      expect(runCommand(db.url, "sign-ins")).toEqual({
        status: 0,
        stdout: "The record of the last 90 days is empty.",
        stderr: "",
      });
      const at = (minutes: number) => new Date(Date.now() - minutes * 60_000);
      const events = [
        { kind: "SIGNED_IN", email: ERIN, at: at(5) },
        { kind: "NOT_LISTED", email: "x\u001b[2J@example.com", at: at(4) },
        { kind: "EMAIL_NOT_CONFIRMED", email: ERIN, at: at(3) },
        { kind: "FAILED", email: null, at: at(2) },
        { kind: "SIGNED_OUT", email: ERIN, at: at(1) },
        { kind: "SIGNED_IN", email: "old@example.com", at: at(91 * 24 * 60) },
      ] as const;
      await db.prisma.signInEvent.createMany({ data: [...events] });
      expect(runCommand(db.url, "sign-ins").stdout.split("\n")).toEqual([
        `${events[0].at.toISOString()}  Signed in  ${ERIN}`,
        `${events[1].at.toISOString()}  Refused: not on the list  x?[2J@example.com`,
        `${events[2].at.toISOString()}  Refused: address not confirmed by Google  ${ERIN}`,
        `${events[3].at.toISOString()}  Refused: Google's reply was not accepted  (no address)`,
        `${events[4].at.toISOString()}  Signed out  ${ERIN}`,
      ]);
    },
  );
});
