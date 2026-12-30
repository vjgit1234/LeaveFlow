import {
  createSignInEvent,
  findSignInEventsSince,
} from "@/data/sign-in-events";
import { oldestRecordKept } from "@/domain/sign-in/rules";
import type { Prisma, SignInEventKind } from "@/generated/prisma/client";

export interface RecordedEvent {
  kind: SignInEventKind;
  /** As reported by Google, if it was. */
  email: string | null;
  at: Date;
}

/** Longer addresses do not exist, but Google's reply is not ours to trust. */
const MAX_EMAIL_LENGTH = 254;

export async function recordEvent(
  db: Prisma.TransactionClient,
  { kind, email, at }: RecordedEvent,
): Promise<void> {
  await createSignInEvent(db, {
    kind,
    email: email && email.trim().toLowerCase().slice(0, MAX_EMAIL_LENGTH),
    at,
  });
}

/** The record, oldest first. For the technical administrator only (FR-013). */
export async function readRecord(
  db: Prisma.TransactionClient,
  now: Date,
): Promise<RecordedEvent[]> {
  const events = await findSignInEventsSince(db, oldestRecordKept(now));
  return events.map(({ kind, email, at }) => ({ kind, email, at }));
}
