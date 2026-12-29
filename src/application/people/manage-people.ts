import {
  createPerson,
  findAnyPersonByEmail,
  findListedPeople,
  findListedPerson,
  updatePerson,
} from "@/data/people";
import { deleteSessionsOf } from "@/data/sessions";
import { normalizeEmail, normalizeName } from "@/domain/sign-in/rules";
import type { PrismaClient } from "@/generated/prisma/client";
import type { Role } from "./person";

// Maintaining the list of people. Only the technical administrator does this,
// with the commands in scripts/: nothing in src/app may call it (FR-004).

export interface ListedPerson {
  email: string;
  name: string;
  role: Role;
}

export type ManageResult =
  | { ok: true; person: ListedPerson }
  | {
      ok: false;
      problem:
        | "INVALID_EMAIL"
        | "INVALID_NAME"
        | "INVALID_ROLE"
        | "EMAIL_TAKEN"
        | "NOT_LISTED"
        | "NOTHING_TO_CHANGE";
    };

function readRole(text: string): Role | null {
  const role = text.trim().toUpperCase();
  return role === "EMPLOYEE" || role === "MANAGER" ? role : null;
}

const toListed = ({ email, name, role }: ListedPerson): ListedPerson => ({
  email,
  name,
  role,
});

export async function listPeople(
  prisma: PrismaClient,
): Promise<ListedPerson[]> {
  return (await findListedPeople(prisma)).map(toListed);
}

/** Adds a person. A removed one gets their earlier requests back (FR-012). */
export async function addPerson(
  prisma: PrismaClient,
  details: { email: string; name: string; role: string },
): Promise<ManageResult> {
  const email = normalizeEmail(details.email);
  const name = normalizeName(details.name);
  const role = readRole(details.role);
  if (!email) {
    return { ok: false, problem: "INVALID_EMAIL" };
  }
  if (!name) {
    return { ok: false, problem: "INVALID_NAME" };
  }
  if (!role) {
    return { ok: false, problem: "INVALID_ROLE" };
  }
  return prisma.$transaction(async (tx): Promise<ManageResult> => {
    const known = await findAnyPersonByEmail(tx, email);
    if (known && known.removedAt === null) {
      return { ok: false, problem: "EMAIL_TAKEN" };
    }
    const person = known
      ? await updatePerson(tx, known.id, { name, role, removedAt: null })
      : await createPerson(tx, { email, name, role });
    return { ok: true, person: toListed(person) };
  });
}

/** Changes a person. Their requests stay with them, also with a new address. */
export async function changePerson(
  prisma: PrismaClient,
  currentEmail: string,
  changes: { email?: string; name?: string; role?: string },
): Promise<ManageResult> {
  const email =
    changes.email === undefined ? undefined : normalizeEmail(changes.email);
  const name =
    changes.name === undefined ? undefined : normalizeName(changes.name);
  const role = changes.role === undefined ? undefined : readRole(changes.role);
  if (email === null) {
    return { ok: false, problem: "INVALID_EMAIL" };
  }
  if (name === null) {
    return { ok: false, problem: "INVALID_NAME" };
  }
  if (role === null) {
    return { ok: false, problem: "INVALID_ROLE" };
  }
  if (email === undefined && name === undefined && role === undefined) {
    return { ok: false, problem: "NOTHING_TO_CHANGE" };
  }
  return prisma.$transaction(async (tx): Promise<ManageResult> => {
    const current = normalizeEmail(currentEmail);
    const person = current && (await findListedPerson(tx, { email: current }));
    if (!person) {
      return { ok: false, problem: "NOT_LISTED" };
    }
    if (email !== undefined && email !== person.email) {
      // Also refuses the address of a removed person, which stays theirs.
      if (await findAnyPersonByEmail(tx, email)) {
        return { ok: false, problem: "EMAIL_TAKEN" };
      }
      // The old address may have been someone else's.
      await deleteSessionsOf(tx, person.id);
    }
    const changed = await updatePerson(tx, person.id, { email, name, role });
    return { ok: true, person: toListed(changed) };
  });
}

/** Removes a person and ends their sign-ins. Their requests are kept. */
export async function removePerson(
  prisma: PrismaClient,
  emailText: string,
  now: Date,
): Promise<ManageResult> {
  return prisma.$transaction(async (tx): Promise<ManageResult> => {
    const email = normalizeEmail(emailText);
    const person = email && (await findListedPerson(tx, { email }));
    if (!person) {
      return { ok: false, problem: "NOT_LISTED" };
    }
    await deleteSessionsOf(tx, person.id);
    const removed = await updatePerson(tx, person.id, { removedAt: now });
    return { ok: true, person: toListed(removed) };
  });
}
