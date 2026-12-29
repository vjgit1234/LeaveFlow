import { existsSync } from "node:fs";
import { getPrisma } from "@/data/prisma";

/** The application's database, with the address from .env if it is not set. */
export function openDatabase() {
  if (existsSync(".env")) {
    // Does not replace settings that are already there.
    process.loadEnvFile(".env");
  }
  return getPrisma();
}

/**
 * Runs a command. A problem ends it with exit code 1 and a clear message.
 * @param {() => Promise<string | { problem: string }>} command
 */
export async function run(command) {
  try {
    const result = await command();
    if (typeof result === "string") {
      console.log(result);
      return;
    }
    console.error(result.problem);
  } catch (error) {
    const { name, code } = /** @type {{ name?: string, code?: string }} */ (
      error
    );
    console.error(
      `Something went wrong and nothing was changed (${code ?? name}).`,
    );
  }
  process.exitCode = 1;
}
