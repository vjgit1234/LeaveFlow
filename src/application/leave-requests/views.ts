import type { LeaveType } from "@/domain/leave/balances";
import type { LeavePeriod } from "@/domain/leave/leave-days";
import type { RuleProblem } from "@/domain/leave/request-rules";
import type { DetailProblem } from "./parse-details";

export type RequestStatus = "PENDING" | "WITHDRAWN";

/** A request as shown to the person who submitted it. */
export interface OwnRequestView extends LeavePeriod {
  id: string;
  version: number;
  leaveType: LeaveType;
  halfDaysUsed: number;
  status: RequestStatus;
  reason: string | null;
}

export function toOwnRequestView(request: OwnRequestView): OwnRequestView {
  return {
    id: request.id,
    version: request.version,
    leaveType: request.leaveType,
    startDate: request.startDate,
    endDate: request.endDate,
    dayPart: request.dayPart,
    halfDaysUsed: request.halfDaysUsed,
    status: request.status,
    reason: request.reason,
  };
}

/**
 * A request as shown to the manager. It has no reason, and nothing that
 * reveals whether one exists (FR-019).
 */
export interface TeamRequestView extends LeavePeriod {
  employeeName: string;
  leaveType: LeaveType;
  halfDaysUsed: number;
  status: RequestStatus;
}

/** Why a request was refused. The presentation layer words each problem. */
export type RequestProblem =
  | DetailProblem
  | RuleProblem
  | { kind: "NOT_SIGNED_IN" }
  | { kind: "USER_SWITCHED" }
  | { kind: "NOT_SAVED" }
  /** Also used for another person's request, to not reveal that it exists. */
  | { kind: "NOT_FOUND" }
  | { kind: "NO_LONGER_PENDING" }
  | { kind: "OUTDATED_VERSION" };

export type RequestResult =
  | { ok: true; request: OwnRequestView }
  | { ok: false; problems: RequestProblem[] };
