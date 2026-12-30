import { deleteSession, findSession } from "@/data/sessions";
import { hasEnded } from "@/domain/sign-in/rules";
import type { PrismaClient } from "@/generated/prisma/client";
import { hashToken } from "./session";
import { recordEvent } from "./record";

/** Ends the sign-in with this code, in every window of the browser. */
export async function signOut({
  prisma,
  token,
  now,
}: {
  prisma: PrismaClient;
  token: string | undefined;
  now: Date;
}): Promise<void> {
  if (!token) {
    return;
  }
  const tokenHash = hashToken(token);
  await prisma.$transaction(async (tx) => {
    const session = await findSession(tx, tokenHash);
    if (!session) {
      return;
    }
    await deleteSession(tx, tokenHash);
    // Stand-in users have no address and are not recorded. A sign-in that had
    // already ended by itself was not ended by signing out.
    if (session.email && !hasEnded(session.expiresAt, now)) {
      await recordEvent(tx, {
        kind: "SIGNED_OUT",
        email: session.email,
        at: now,
      });
    }
  });
}
