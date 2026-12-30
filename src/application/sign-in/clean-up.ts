import { logUnexpectedError } from "@/application/log-unexpected-error";
import { getPrisma } from "@/data/prisma";
import { deleteSessionsEndedBy } from "@/data/sessions";
import { deleteSignInEventsBefore } from "@/data/sign-in-events";
import { oldestRecordKept } from "@/domain/sign-in/rules";
import type { PrismaClient } from "@/generated/prisma/client";

const DAY_MS = 24 * 60 * 60 * 1000;

/** Deletes old entries of the record, and sessions that have ended. */
export async function cleanUp(prisma: PrismaClient, now: Date): Promise<void> {
  await deleteSignInEventsBefore(prisma, oldestRecordKept(now));
  await deleteSessionsEndedBy(prisma, now);
}

/** Cleans up now and then every day, while LeaveFlow runs (FR-013). */
export async function cleanUpDaily(): Promise<void> {
  const attempt = async () => {
    try {
      await cleanUp(getPrisma(), new Date());
    } catch (error) {
      logUnexpectedError("Deleting old sign-in entries failed", error);
    }
  };
  await attempt();
  setInterval(attempt, DAY_MS).unref();
}
