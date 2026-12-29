import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { runCommand } from "./run-command";
import { addToList } from "./sign-in-helpers";
import { createTestDatabase, type TestDatabase } from "./test-database";

// Runs the real commands, which takes a moment each.
describe("maintaining the list (FR-003, FR-004)", { timeout: 60_000 }, () => {
  let db: TestDatabase;

  beforeAll(async () => {
    db = await createTestDatabase();
  });
  afterAll(async () => {
    await db?.cleanup();
  });
  beforeEach(async () => {
    await db.prisma.session.deleteMany();
    await db.prisma.leaveRequest.deleteMany();
    await db.prisma.person.deleteMany();
  });

  const people = (...args: string[]) => runCommand(db.url, "people", ...args);
  const everyone = () =>
    db.prisma.person.findMany({ orderBy: { email: "asc" } });

  /** Records a request and a sign-in for this person. */
  async function giveRequestAndSession(personId: string) {
    await db.prisma.leaveRequest.create({
      data: {
        employeeId: personId,
        leaveType: "ANNUAL",
        startDate: "2027-03-08",
        endDate: "2027-03-08",
        dayPart: "FULL",
        halfDaysUsed: 2,
      },
    });
    await db.prisma.session.create({
      data: {
        tokenHash: personId,
        personId,
        expiresAt: new Date("2099-01-01"),
      },
    });
  }

  it("adds people and lists them", async () => {
    expect(people("list")).toMatchObject({
      status: 0,
      stdout: "The list is empty. Nobody can sign in.",
    });
    expect(
      people(
        ...["add", "--email", " Max@Example.com "],
        ...["--name", "Max Invented", "--role", "manager"],
      ),
    ).toEqual({
      status: 0,
      stdout: "Added: max@example.com  Max Invented  (manager)",
      stderr: "",
    });
    await addToList(db.prisma, "erin@example.com", "Erin Fictional");
    expect(people("list").stdout).toBe(
      "erin@example.com  Erin Fictional  (employee)\nmax@example.com  Max Invented  (manager)",
    );
  });

  it("FR-012: keeps the requests of a removed person, who gets them back", async () => {
    const { id } = await addToList(
      db.prisma,
      "erin@example.com",
      "Erin Fictional",
    );
    await giveRequestAndSession(id);

    expect(people("remove", "--email", "Erin@example.com")).toMatchObject({
      status: 0,
      stdout: "Removed: erin@example.com  Erin Fictional  (employee)",
    });
    expect(people("list").stdout).toContain("The list is empty.");
    expect(await db.prisma.session.count()).toBe(0);
    expect(
      await db.prisma.leaveRequest.findMany({ where: { employeeId: id } }),
    ).toHaveLength(1);

    expect(
      people(
        ...["add", "--email", "erin@example.com"],
        ...["--name", "Erin Renamed", "--role", "employee"],
      ).status,
    ).toBe(0);
    expect(await everyone()).toEqual([
      expect.objectContaining({ id, name: "Erin Renamed", removedAt: null }),
    ]);
  });

  it("Q14: keeps the requests after a change of address, and ends sign-ins", async () => {
    const { id } = await addToList(
      db.prisma,
      "erin@example.com",
      "Erin Fictional",
    );
    await giveRequestAndSession(id);

    // Another change leaves the person signed in.
    expect(
      people("change", "--email", "erin@example.com", "--role", "manager")
        .status,
    ).toBe(0);
    expect(await db.prisma.session.count()).toBe(1);

    expect(
      people(
        ...["change", "--email", "erin@example.com"],
        ...["--new-email", "New@Example.com"],
      ).stdout,
    ).toBe("Changed: new@example.com  Erin Fictional  (manager)");
    expect(await everyone()).toEqual([
      expect.objectContaining({ id, email: "new@example.com" }),
    ]);
    expect(await db.prisma.session.count()).toBe(0);
    expect(await db.prisma.leaveRequest.count()).toBe(1);
  });

  const taken =
    "This address is already on the list, or belongs to a removed person. Nothing was changed.";
  const erin = ["--email", "erin@example.com"];
  const add = (email: string, name: string, role: string) => [
    ...["add", "--email", email, "--name", name, "--role", role],
  ];
  it.each([
    ["invalid address", add("erin", "X", "employee"), "not a valid email"],
    ["empty name", add("new@example.com", " ", "employee"), "1 to 100"],
    ["other role", add("new@example.com", "X", "admin"), "employee or manager"],
    ["A-5: second entry", add("ERIN@example.com", "X", "manager"), taken],
    [
      "address of someone else",
      ["change", ...erin, "--new-email", "max@example.com"],
      taken,
    ],
    [
      "reading 5: address of a removed person",
      ["change", ...erin, "--new-email", "removed@example.com"],
      taken,
    ],
    ["invalid change", ["change", ...erin, "--role", "x"], "employee or"],
    ["no change", ["change", ...erin], "Say what to change"],
    [
      "change of a removed person",
      ["change", "--email", "removed@example.com", "--name", "X"],
      "Nobody with this address",
    ],
    [
      "removing someone unknown",
      ["remove", "--email", "nobody@example.com"],
      "Nobody with this address",
    ],
    ["missing details", ["add", ...erin], "Usage:"],
    ["unknown command", ["delete", ...erin], "Usage:"],
    ["unknown option", ["list", "--all"], "Usage:"],
    ["no command", [], "Usage:"],
  ])("refuses and changes nothing: %s", async (_name, args, message) => {
    await addToList(db.prisma, "erin@example.com", "Erin Fictional");
    await addToList(db.prisma, "max@example.com", "Max Invented", "MANAGER");
    const removed = await addToList(db.prisma, "removed@example.com", "Gone");
    await db.prisma.person.update({
      where: { id: removed.id },
      data: { removedAt: new Date("2027-03-01") },
    });
    const before = await everyone();

    const result = people(...args);
    expect(result.status).toBe(1);
    expect(result.stdout).toBe("");
    expect(result.stderr).toContain(message);
    expect(await everyone()).toEqual(before);
  });
});
