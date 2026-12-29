import type { Prisma } from "@/generated/prisma/client";

type Database = Prisma.TransactionClient;

export function createSignInEvent(
  db: Database,
  data: Prisma.SignInEventUncheckedCreateInput,
) {
  return db.signInEvent.create({ data });
}

export function findSignInEventsSince(db: Database, oldest: Date) {
  return db.signInEvent.findMany({
    where: { at: { gte: oldest } },
    orderBy: { at: "asc" },
  });
}

export function deleteSignInEventsBefore(db: Database, oldest: Date) {
  return db.signInEvent.deleteMany({ where: { at: { lt: oldest } } });
}
