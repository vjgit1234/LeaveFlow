import type { Prisma } from "@/generated/prisma/client";

/** The client, or the transaction that a read–check–write runs in (R8). */
type Database = Prisma.TransactionClient;

export function findPendingRequests(db: Database, employeeId: string) {
  return db.leaveRequest.findMany({
    where: { employeeId, status: "PENDING" },
    orderBy: { startDate: "asc" },
  });
}

const newestSubmissionFirst = [
  { submittedAt: "desc" },
  { id: "desc" },
] satisfies Prisma.LeaveRequestOrderByWithRelationInput[];

export function findOwnRequests(db: Database, employeeId: string) {
  return db.leaveRequest.findMany({
    where: { employeeId },
    orderBy: newestSubmissionFirst,
  });
}

/** Finds a request only if it belongs to this person. */
export function findOwnRequest(db: Database, employeeId: string, id: string) {
  return db.leaveRequest.findFirst({ where: { id, employeeId } });
}

/** Requests of several people. Never reads the reason (FR-019). */
export function findTeamRequests(db: Database, employeeIds: string[]) {
  return db.leaveRequest.findMany({
    where: { employeeId: { in: employeeIds } },
    orderBy: newestSubmissionFirst,
    select: {
      employeeId: true,
      leaveType: true,
      startDate: true,
      endDate: true,
      dayPart: true,
      halfDaysUsed: true,
      status: true,
    },
  });
}

type RequestDetails = Required<
  Pick<
    Prisma.LeaveRequestUncheckedCreateInput,
    | "leaveType"
    | "startDate"
    | "endDate"
    | "dayPart"
    | "halfDaysUsed"
    | "reason"
  >
>;

export function createRequest(
  db: Database,
  data: RequestDetails & { employeeId: string },
) {
  return db.leaveRequest.create({ data });
}

/**
 * Saves new details if the request is still Pending and has the version that
 * the person opened (R10). Returns null when it was not updated.
 */
export async function updatePendingRequest(
  db: Database,
  where: { id: string; employeeId: string; version: number },
  data: RequestDetails,
) {
  const [updated] = await db.leaveRequest.updateManyAndReturn({
    where: { ...where, status: "PENDING" },
    data: { ...data, version: { increment: 1 } },
  });
  return updated ?? null;
}

/** Withdraws a Pending request. Returns null when it was not updated. */
export async function withdrawPendingRequest(
  db: Database,
  where: { id: string; employeeId: string },
) {
  const [updated] = await db.leaveRequest.updateManyAndReturn({
    where: { ...where, status: "PENDING" },
    data: { status: "WITHDRAWN", version: { increment: 1 } },
  });
  return updated ?? null;
}
