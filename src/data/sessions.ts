import type { Prisma } from "@/generated/prisma/client";

type Database = Prisma.TransactionClient;

export function createSession(
  db: Database,
  data: Prisma.SessionUncheckedCreateInput,
) {
  return db.session.create({ data });
}

export function findSession(db: Database, tokenHash: string) {
  return db.session.findUnique({ where: { tokenHash } });
}

export function deleteSession(db: Database, tokenHash: string) {
  return db.session.deleteMany({ where: { tokenHash } });
}

export function deleteSessionsOf(db: Database, personId: string) {
  return db.session.deleteMany({ where: { personId } });
}

export function deleteSessionsEndedBy(db: Database, now: Date) {
  return db.session.deleteMany({ where: { expiresAt: { lte: now } } });
}
