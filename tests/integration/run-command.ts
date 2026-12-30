import { spawnSync } from "node:child_process";

/** Runs a command of the technical administrator, as they would. */
export function runCommand(
  databaseUrl: string,
  script: "people" | "sign-ins",
  ...args: string[]
) {
  const { status, stdout, stderr } = spawnSync(
    "npm",
    ["run", "--silent", script, "--", ...args],
    {
      env: { ...process.env, DATABASE_URL: databaseUrl },
      encoding: "utf8",
    },
  );
  return { status, stdout: stdout.trim(), stderr: stderr.trim() };
}
