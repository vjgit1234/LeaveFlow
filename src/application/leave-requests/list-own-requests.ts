import type { StandInUser } from "@/application/stand-in-users";
import { findOwnRequests } from "@/data/leave-requests";
import type { PrismaClient } from "@/generated/prisma/client";
import { toOwnRequestView, type OwnRequestView } from "./views";

export type OwnRequestsResult =
  { ok: true; requests: OwnRequestView[] } | { ok: false; problem: "NO_USER" };

/** The current user's own requests, newest submission first (FR-015). */
export async function listOwnRequests({
  prisma,
  user,
}: {
  prisma: PrismaClient;
  user: StandInUser | null;
}): Promise<OwnRequestsResult> {
  if (!user) {
    return { ok: false, problem: "NO_USER" };
  }
  const requests = await findOwnRequests(prisma, user.id);
  return { ok: true, requests: requests.map(toOwnRequestView) };
}
