// Confirms that the production build has no stand-in users, and that no one
// can sign in as one (FR-006; specs/005-sign-in, R8). Run after the build.
import { execFileSync, spawn } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import path from "node:path";
import { SESSION_COOKIE, startSession } from "@/application/sign-in/session";
import { STAND_IN_USERS } from "@/application/stand-in-users";
import { createPrismaClient } from "@/data/client";

const BUILD = ".next";
// Left by the development server and the compiler. Not part of the build.
const NOT_BUILD = new Set(["dev", "cache"]);

/** @type {string[]} */
const problems = [];

// 1. No name or ID of a stand-in user in any file.
const files = readdirSync(BUILD, { withFileTypes: true })
  .filter((entry) => !NOT_BUILD.has(entry.name))
  .flatMap((entry) => {
    const start = path.join(BUILD, entry.name);
    return entry.isDirectory()
      ? readdirSync(start, { recursive: true, withFileTypes: true })
          .filter((inner) => inner.isFile())
          .map((inner) => path.join(inner.parentPath, inner.name))
      : [start];
  });
const forbidden = STAND_IN_USERS.flatMap(({ id, name }) => [id, name]);
let hasExpectedText = false;
for (const file of files) {
  const text = readFileSync(file, "latin1");
  hasExpectedText ||= text.includes(SESSION_COOKIE);
  for (const word of forbidden) {
    if (text.includes(word)) {
      problems.push(`${file} contains "${word}".`);
    }
  }
}
if (!hasExpectedText) {
  problems.push("The build does not contain LeaveFlow. Was it searched?");
}

// 2. The running build refuses them, but accepts a listed person.
const dir = mkdtempSync(path.join(tmpdir(), "leaveflow-check-"));
const DATABASE_URL = `file:${path.join(dir, "check.db")}`;
const env = { ...process.env, DATABASE_URL };
execFileSync("npx", ["prisma", "migrate", "deploy"], { env, stdio: "pipe" });
const prisma = createPrismaClient(DATABASE_URL);

const port = await new Promise((resolve) => {
  const probe = createServer().listen(0, "127.0.0.1", () => {
    const { port } = /** @type {import("node:net").AddressInfo} */ (
      probe.address()
    );
    probe.close(() => resolve(port));
  });
});
const server = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "start", "--port", String(port)],
  { env, stdio: "ignore" },
);
const stopped = new Promise((resolve) => server.on("exit", resolve));

try {
  const address = `http://localhost:${port}`;
  const deadline = Date.now() + 30_000;
  while (!(await fetch(`${address}/sign-in`).catch(() => null))) {
    if (Date.now() > deadline || server.exitCode !== null) {
      throw new Error("The build did not start.");
    }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }

  const page = await (await fetch(`${address}/sign-in`)).text();
  if (!page.includes("Sign in with Google") || page.includes("stand-in")) {
    problems.push("The sign-in page is not as expected.");
  }

  const attempt = await fetch(`${address}/sign-in/stand-in`, {
    method: "POST",
    body: new URLSearchParams({ userId: STAND_IN_USERS[0].id }),
    redirect: "manual",
  });
  if (attempt.status !== 404 || attempt.headers.has("set-cookie")) {
    problems.push(`Signing in as a stand-in user gives ${attempt.status}.`);
  }

  /** @param {string} personId */
  const openRequests = async (personId) => {
    const person = { id: personId, email: null };
    const token = await startSession(prisma, person, new Date());
    const response = await fetch(`${address}/requests`, {
      headers: { cookie: `${SESSION_COOKIE}=${token}` },
      redirect: "manual",
    });
    return response.status;
  };
  for (const { id } of STAND_IN_USERS) {
    const status = await openRequests(id);
    if (status !== 307) {
      problems.push(`A session of ${id} gives ${status}.`);
    }
  }
  const listed = await prisma.person.create({
    data: { email: "listed@example.com", name: "Listed", role: "EMPLOYEE" },
  });
  const status = await openRequests(listed.id);
  if (status !== 200) {
    problems.push(`A session of a listed person gives ${status}.`);
  }
} finally {
  server.kill();
  await stopped;
  await prisma.$disconnect();
  rmSync(dir, { recursive: true, force: true });
}

if (problems.length > 0) {
  console.error(problems.join("\n"));
  process.exitCode = 1;
} else {
  console.log(
    `No stand-in users in the production build (${files.length} files searched).`,
  );
}
