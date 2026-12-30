import type { Prisma } from "@/generated/prisma/client";

type Database = Prisma.TransactionClient;

type PersonDetails = Pick<
  Prisma.PersonUncheckedCreateInput,
  "email" | "name" | "role"
>;

const onList = { removedAt: null };

export function findListedPeople(db: Database) {
  return db.person.findMany({ where: onList, orderBy: { email: "asc" } });
}

export function findListedPerson(
  db: Database,
  by: { id: string } | { email: string },
) {
  return db.person.findFirst({ where: { ...by, ...onList } });
}

/** Also finds people who were removed from the list. */
export function findAnyPersonByEmail(db: Database, email: string) {
  return db.person.findUnique({ where: { email } });
}

/** Employees, also those removed from the list (FR-012). */
export function findAllEmployees(db: Database) {
  return db.person.findMany({
    where: { role: "EMPLOYEE" },
    select: { id: true, name: true },
  });
}

export function createPerson(db: Database, data: PersonDetails) {
  return db.person.create({ data });
}

export function updatePerson(
  db: Database,
  id: string,
  data: Partial<PersonDetails> & { removedAt?: Date | null },
) {
  return db.person.update({ where: { id }, data });
}
