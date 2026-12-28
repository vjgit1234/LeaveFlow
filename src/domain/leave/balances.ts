export type LeaveType = "ANNUAL" | "SICK" | "UNPAID";

/** Fixed test balances in days, the same for every stand-in user (FR-008). */
const STARTING_DAYS: Record<LeaveType, number> = {
  ANNUAL: 15,
  SICK: 10,
  UNPAID: 10,
};

/** Starting balance minus the user's Pending requests of the same type. */
export function availableHalfDays(
  leaveType: LeaveType,
  pendingRequests: readonly { leaveType: LeaveType; halfDaysUsed: number }[],
): number {
  return pendingRequests
    .filter((request) => request.leaveType === leaveType)
    .reduce(
      (available, request) => available - request.halfDaysUsed,
      STARTING_DAYS[leaveType] * 2,
    );
}

export interface Balance {
  leaveType: LeaveType;
  halfDays: number;
}

/** The available days of every leave type, always in the same order. */
export function allBalances(
  pendingRequests: Parameters<typeof availableHalfDays>[1],
): Balance[] {
  return (Object.keys(STARTING_DAYS) as LeaveType[]).map((leaveType) => ({
    leaveType,
    halfDays: availableHalfDays(leaveType, pendingRequests),
  }));
}
