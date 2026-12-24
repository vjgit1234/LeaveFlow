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

/** Why a request was refused. The presentation layer words each problem. */
export type RequestProblem =
  | DetailProblem
  | RuleProblem
  | { kind: "NO_USER" }
  | { kind: "USER_SWITCHED" }
  | { kind: "NOT_SAVED" };

export type RequestResult =
  | { ok: true; request: OwnRequestView }
  | { ok: false; problems: RequestProblem[] };
