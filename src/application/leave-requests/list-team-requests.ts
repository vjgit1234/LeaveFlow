import type { Person } from "@/application/people/person";
import { findTeamRequests } from "@/data/leave-requests";
import { findAllEmployees } from "@/data/people";
import type { PrismaClient } from "@/generated/prisma/client";
import type { TeamRequestView } from "./views";

export type TeamRequestsResult =
  | { ok: true; requests: TeamRequestView[] }
  | { ok: false; problem: "NOT_SIGNED_IN" | "NOT_MANAGER" };

/**
 * Whose requests this manager sees: those of all employees on the list, also
 * of removed ones (FR-010, FR-012). The stand-in manager sees only stand-in
 * employees, so that test data and listed people never mix.
 */
async function findEmployeesFor(
  prisma: PrismaClient,
  manager: Person,
): Promise<{ id: string; name: string }[]> {
  if (process.env.NODE_ENV !== "production") {
    const { findStandInUser, STAND_IN_USERS } =
      await import("@/application/stand-in-users");
    if (findStandInUser(manager.id)) {
      return STAND_IN_USERS.filter(({ role }) => role === "EMPLOYEE");
    }
  }
  return findAllEmployees(prisma);
}

/** The employees' requests, for managers only (FR-019). */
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
    (await findEmployeesFor(prisma, user)).map(({ id, name }) => [id, name]),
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
