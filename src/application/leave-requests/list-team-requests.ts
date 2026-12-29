import type { Person } from "@/application/people/person";
import { STAND_IN_USERS } from "@/application/stand-in-users";
import { findTeamRequests } from "@/data/leave-requests";
import type { PrismaClient } from "@/generated/prisma/client";
import type { TeamRequestView } from "./views";

export type TeamRequestsResult =
  | { ok: true; requests: TeamRequestView[] }
  | { ok: false; problem: "NOT_SIGNED_IN" | "NOT_MANAGER" };

/** The employees' requests, for the manager only (FR-019). */
export async function listTeamRequests({
  prisma,
  user,
}: {
  prisma: PrismaClient;
  user: Person | null;
}): Promise<TeamRequestsResult> {
  if (!user) {
    return { ok: false, problem: "NOT_SIGNED_IN" };
  }
  if (user.role !== "MANAGER") {
    return { ok: false, problem: "NOT_MANAGER" };
  }
  const names = new Map(
    STAND_IN_USERS.filter(({ role }) => role === "EMPLOYEE").map(
      ({ id, name }) => [id, name],
    ),
  );
  const requests = await findTeamRequests(prisma, [...names.keys()]);
  return {
    ok: true,
    requests: requests.map(({ employeeId, ...details }) => ({
      employeeName: names.get(employeeId) ?? employeeId,
      ...details,
    })),
  };
}
