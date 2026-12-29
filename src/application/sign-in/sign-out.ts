import { deleteSession } from "@/data/sessions";
import type { PrismaClient } from "@/generated/prisma/client";
import { hashToken } from "./current-person";

/** Ends the sign-in with this code, in every window of the browser. */
export async function signOut({
  prisma,
  token,
}: {
  prisma: PrismaClient;
  token: string | undefined;
}): Promise<void> {
  if (token) {
    await deleteSession(prisma, hashToken(token));
  }
}
