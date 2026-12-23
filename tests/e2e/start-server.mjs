// Starts the application for end-to-end tests with a temporary SQLite
// database, so that tests never touch the development database.
// Usage: node tests/e2e/start-server.mjs <port>
import { execFileSync, spawn } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const port = process.argv[2];
if (!port) {
  throw new Error("Usage: node tests/e2e/start-server.mjs <port>");
}

const dir = mkdtempSync(path.join(tmpdir(), "leaveflow-e2e-"));
process.on("exit", () => rmSync(dir, { recursive: true, force: true }));

const env = {
  ...process.env,
  DATABASE_URL: `file:${path.join(dir, "e2e.db")}`,
};

execFileSync("npx", ["prisma", "migrate", "deploy"], { env, stdio: "inherit" });

const server = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "dev", "--port", port],
  { env, stdio: "inherit" },
);
server.on("exit", (code) => process.exit(code ?? 0));

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => server.kill(signal));
}
