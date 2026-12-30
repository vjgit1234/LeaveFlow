// Maintains the list of people who may sign in. For the technical
// administrator (specs/005-sign-in, R7). Usage: see HELP.
import { parseArgs } from "node:util";
import {
  addPerson,
  changePerson,
  listPeople,
  removePerson,
  type ListedPerson,
  type ManageResult,
} from "@/application/people/manage-people";
import { openDatabase, run } from "./database.mjs";

const HELP = `Usage:
  npm run people -- list
  npm run people -- add --email <address> --name "<name>" --role <employee|manager>
  npm run people -- change --email <address> [--new-email <address>] [--name "<name>"] [--role <employee|manager>]
  npm run people -- remove --email <address>

Until use with real people is approved, add only Google accounts made for testing.`;

const PROBLEMS: Record<
  Extract<ManageResult, { ok: false }>["problem"],
  string
> = {
  INVALID_EMAIL: "This is not a valid email address.",
  INVALID_NAME: "The name must have 1 to 100 characters.",
  INVALID_ROLE: "The role must be employee or manager.",
  EMAIL_TAKEN:
    "This address is already on the list, or belongs to a removed person.",
  NOT_LISTED: "Nobody with this address is on the list.",
  NOTHING_TO_CHANGE: "Say what to change: --new-email, --name or --role.",
};

const describe = ({ email, name, role }: ListedPerson) =>
  `${email}  ${name}  (${role.toLowerCase()})`;

function report(done: string, result: ManageResult) {
  return result.ok
    ? `${done}: ${describe(result.person)}`
    : { problem: `${PROBLEMS[result.problem]} Nothing was changed.` };
}

function readArguments() {
  try {
    return parseArgs({
      allowPositionals: true,
      options: {
        email: { type: "string" },
        "new-email": { type: "string" },
        name: { type: "string" },
        role: { type: "string" },
      },
    });
  } catch {
    return null;
  }
}

await run(async () => {
  const parsed = readArguments();
  const [command, ...rest] = parsed?.positionals ?? [];
  if (!parsed || rest.length > 0) {
    return { problem: HELP };
  }
  const { email, "new-email": newEmail, name, role } = parsed.values;

  if (command === "list") {
    const people = await listPeople(openDatabase());
    return people.length > 0
      ? people.map(describe).join("\n")
      : "The list is empty. Nobody can sign in.";
  }
  if (command === "add" && email && name !== undefined && role !== undefined) {
    const details = { email, name, role };
    return report("Added", await addPerson(openDatabase(), details));
  }
  if (command === "change" && email) {
    const changes = { email: newEmail, name, role };
    return report(
      "Changed",
      await changePerson(openDatabase(), email, changes),
    );
  }
  if (command === "remove" && email) {
    return report(
      "Removed",
      await removePerson(openDatabase(), email, new Date()),
    );
  }
  return { problem: HELP };
});
