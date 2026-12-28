import type { Balance, LeaveType } from "./balances";

export const MAX_QUESTION_LENGTH = 300;

/** How many earlier questions help to understand a new one (FR-009). */
export const MAX_EARLIER_QUESTIONS = 5;

/** What a question asks about. It holds no numbers and no free text. */
export interface Reading {
  /** Leave types that the person asks about for themselves. */
  ownBalanceTypes: readonly LeaveType[];
  asksUnknownLeaveType: boolean;
  asksAboutOtherPerson: boolean;
  asksSomethingElse: boolean;
}

/** A part of a question that is not answered. */
export type UnansweredPart =
  "UNKNOWN_LEAVE_TYPE" | "OTHER_PERSON" | "SOMETHING_ELSE";

export type Reply =
  | { kind: "ANSWER"; balances: Balance[]; unanswered: UnansweredPart[] }
  | {
      kind: "CANNOT_ANSWER";
      unanswered: UnansweredPart[];
      ownBalances: Balance[];
    }
  | { kind: "NOT_UNDERSTOOD"; ownBalances: Balance[] };

/**
 * Decides what a question is answered with. Only the person's own balances
 * go in, so no reading can bring out anyone else's (FR-006).
 */
export function decideReply(reading: Reading, ownBalances: Balance[]): Reply {
  const unanswered: UnansweredPart[] = [];
  if (reading.asksUnknownLeaveType) {
    unanswered.push("UNKNOWN_LEAVE_TYPE");
  }
  if (reading.asksAboutOtherPerson) {
    unanswered.push("OTHER_PERSON");
  }
  if (reading.asksSomethingElse) {
    unanswered.push("SOMETHING_ELSE");
  }

  const balances = ownBalances.filter(({ leaveType }) =>
    reading.ownBalanceTypes.includes(leaveType),
  );
  if (balances.length > 0) {
    return { kind: "ANSWER", balances, unanswered };
  }
  return unanswered.length > 0
    ? { kind: "CANNOT_ANSWER", unanswered, ownBalances }
    : { kind: "NOT_UNDERSTOOD", ownBalances };
}
