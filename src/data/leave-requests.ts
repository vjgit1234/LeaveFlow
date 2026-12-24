import type { Prisma } from "@/generated/prisma/client";

/** The client, or the transaction that a read–check–write runs in (R8). */
type Database = Prisma.TransactionClient;

export function findPendingRequests(db: Database, employeeId: string) {
  return db.leaveRequest.findMany({
    where: { employeeId, status: "PENDING" },
    orderBy: { startDate: "asc" },
  });
}

export function createRequest(
  db: Database,
  data: Pick<
    Prisma.LeaveRequestUncheckedCreateInput,
    | "employeeId"
    | "leaveType"
    | "startDate"
    | "endDate"
    | "dayPart"
    | "halfDaysUsed"
    | "reason"
  >,
) {
  return db.leaveRequest.create({ data });
}
