import type { Person } from "@/application/people/person";
import { findOwnRequests } from "@/data/leave-requests";
import type { PrismaClient } from "@/generated/prisma/client";
import { toOwnRequestView, type OwnRequestView } from "./views";

export type OwnRequestsResult =
  | { ok: true; requests: OwnRequestView[] }
  | { ok: false; problem: "NOT_SIGNED_IN" };

/** The current user's own requests, newest submission first (FR-015). */
export async function listOwnRequests({
  prisma,
  user,
}: {
  prisma: PrismaClient;
  user: Person | null;
}): Promise<OwnRequestsResult> {
  if (!user) {
    return { ok: false, problem: "NOT_SIGNED_IN" };
  }
  const requests = await findOwnRequests(prisma, user.id);
  return { ok: true, requests: requests.map(toOwnRequestView) };
}
