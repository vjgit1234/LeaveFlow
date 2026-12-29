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
import {
  findPersonByToken,
  sessionCookie,
  startSession,
} from "@/application/sign-in/current-person";
import { findStandInPerson } from "@/application/sign-in/stand-in-sign-in";
import { createTestDatabase, type TestDatabase } from "./test-database";

const START = new Date("2027-03-01T12:00:00.000Z");
const HOUR = 60 * 60 * 1000;
const later = (ms: number) => new Date(START.getTime() + ms);

describe("the current person", () => {
  let db: TestDatabase;
  let personId: string;

  beforeAll(async () => {
    db = await createTestDatabase();
  });
  afterAll(async () => {
    await db?.cleanup();
  });
  beforeEach(async () => {
    await db.prisma.session.deleteMany();
    await db.prisma.person.deleteMany();
    const person = await db.prisma.person.create({
      data: {
        email: "erin@example.com",
        name: "Erin Fictional",
        role: "EMPLOYEE",
      },
    });
    personId = person.id;
  });
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  const signIn = (id = personId) =>
    startSession(db.prisma, { id, email: null }, START);
  const find = (token: string | undefined, now = later(HOUR)) =>
    findPersonByToken({ db: db.prisma, token, now });

  it("AS-1.1: is the listed person with name and role from the list", async () => {
    expect(await find(await signIn())).toStrictEqual({
      id: personId,
      name: "Erin Fictional",
      role: "EMPLOYEE",
    });
  });

  it.each([undefined, "", "unknown", "employee-1"])(
    "FR-005: is nobody for the code %j",
    async (token) => {
      await signIn();
      expect(await find(token)).toBeNull();
    },
  );

  it("R3: stores only a hash of the code, which does not work as a code", async () => {
    const token = await signIn();
    const [session] = await db.prisma.session.findMany();
    expect(JSON.stringify(session)).not.toContain(token);
    expect(await find(session.tokenHash)).toBeNull();
    expect(token.length).toBeGreaterThanOrEqual(43);
    expect(await signIn()).not.toBe(token);
  });

  it("AS-3.5, FR-008: lasts 12 hours, also while in use", async () => {
    const token = await signIn();
    for (let hour = 1; hour < 12; hour++) {
      expect(await find(token, later(hour * HOUR))).not.toBeNull();
    }
    expect(await find(token, later(12 * HOUR - 1))).not.toBeNull();
    expect(await find(token, later(12 * HOUR))).toBeNull();
  });

  it("AS-2.5: is nobody as soon as the person is removed from the list", async () => {
    const token = await signIn();
    await db.prisma.person.update({
      where: { id: personId },
      data: { removedAt: START },
    });
    expect(await find(token)).toBeNull();
  });

  it("AS-2.6: has the new role as soon as it changes", async () => {
    const token = await signIn();
    await db.prisma.person.update({
      where: { id: personId },
      data: { role: "MANAGER" },
    });
    expect(await find(token)).toMatchObject({ role: "MANAGER" });
  });

  it("FR-006: can be a stand-in user, but never in production", async () => {
    const token = await signIn("manager-1");
    expect(await find(token)).toMatchObject({
      name: "Morgan Specimen",
      role: "MANAGER",
    });
    expect(await findStandInPerson("manager-1")).not.toBeNull();

    vi.stubEnv("NODE_ENV", "production");
    expect(await find(token)).toBeNull();
    expect(await findStandInPerson("manager-1")).toBeNull();
    // Listed people are still found.
    expect(await find(await signIn())).not.toBeNull();
  });

  it.each([
    ["http://localhost:3000", false],
    ["https://leaveflow.example.com", true],
    [undefined, false],
  ])("R3: protects the cookie at the address %s", (address, secure) => {
    vi.stubEnv("LEAVEFLOW_URL", address);
    expect(sessionCookie("code")).toEqual({
      name: "leaveflow_session",
      value: "code",
      httpOnly: true,
      sameSite: "lax",
      secure,
      path: "/",
      maxAge: 12 * 60 * 60,
    });
  });
});
