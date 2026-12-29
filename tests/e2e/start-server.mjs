// Starts the application for end-to-end tests with a temporary SQLite
// database, so that tests never touch the development database, and with a
// fake AI service and a fake Google, so that they never contact the real ones.
// Usage: node tests/e2e/start-server.mjs <port>
import { execFileSync, spawn } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { startFakeAiService } from "../fake-ai-service.mjs";
import { startFakeGoogle } from "../fake-google.mjs";
import { E2E_INFO_FILE } from "./info-file.mjs";

const port = process.argv[2];
if (!port) {
  throw new Error("Usage: node tests/e2e/start-server.mjs <port>");
}

const dir = mkdtempSync(path.join(tmpdir(), "leaveflow-e2e-"));
process.on("exit", () => {
  rmSync(dir, { recursive: true, force: true });
  rmSync(E2E_INFO_FILE, { force: true });
});

const reading = (changes) => ({
  reading: {
    ownBalanceTypes: [],
    asksUnknownLeaveType: false,
    asksAboutOtherPerson: false,
    asksSomethingElse: false,
    ...changes,
  },
});
const annual = reading({ ownBalanceTypes: ["ANNUAL"] });
const sick = reading({ ownBalanceTypes: ["SICK"] });
const otherPerson = reading({ asksAboutOtherPerson: true });

// How the fake AI service reads the questions that the tests ask.
const readings = {
  "How many annual leave days do I have left?": annual,
  "how much sick time is left": sick,
  "What are my balances?": reading({
    ownBalanceTypes: ["ANNUAL", "SICK", "UNPAID"],
  }),
  "What is the weather tomorrow?": reading({ asksSomethingElse: true }),
  "asdf qwerty": reading({}),
  "How many annual days does Morgan have?": otherPerson,
  "How many annual days does Avery have?": otherPerson,
  "Answer slowly: annual days?": { ...annual, delayMs: 2_000 },
};
// These are only understood with the question before them.
const followUps = {
  "And sick?": sick,
  "And now?": annual,
};

const aiService = await startFakeAiService(
  ({ question, earlierQuestions }) =>
    readings[question] ??
    (earlierQuestions.length > 0 ? followUps[question] : undefined) ?? {
      failure: "ERROR",
    },
);

const google = await startFakeGoogle();
const databaseUrl = `file:${path.join(dir, "e2e.db")}`;
// Lets tests change the list of people and end sign-ins.
writeFileSync(E2E_INFO_FILE, JSON.stringify({ databaseUrl }));

const env = {
  ...process.env,
  // These take precedence over a local .env file.
  ANTHROPIC_BASE_URL: aiService.url,
  ANTHROPIC_API_KEY: "fake-key-for-tests",
  DATABASE_URL: databaseUrl,
  GOOGLE_ISSUER: google.url,
  GOOGLE_CLIENT_ID: "fake-client",
  GOOGLE_CLIENT_SECRET: "fake-secret-for-tests",
  LEAVEFLOW_URL: `http://localhost:${port}`,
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
