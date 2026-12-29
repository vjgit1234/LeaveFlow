import {
  formatDate,
  formatDays,
  formatPeriod,
  LEAVE_TYPE_LABELS,
} from "@/app/_components/leave-format";
import { SignInLink } from "@/app/_components/sign-in-link";
import type { RequestProblem } from "@/application/leave-requests/views";

/** NO_ANSWER: the browser got no reply, so the outcome is not known. */
export type ShownProblem = RequestProblem | { kind: "NO_ANSWER" };

export type AttemptedAction = "SUBMIT" | "CHANGE" | "WITHDRAW";

const REFUSED: Record<AttemptedAction, string> = {
  SUBMIT: "Your request was not submitted.",
  CHANGE: "Your change was not saved. The request is as it was before.",
  WITHDRAW: "Your request was not withdrawn.",
};

const UNKNOWN: Record<AttemptedAction, string> = {
  SUBMIT: "Your request may not have been submitted.",
  CHANGE: "Your change may not have been saved.",
  WITHDRAW: "Your request may not have been withdrawn.",
};

const DETAIL_NAMES = {
  leaveType: "a leave type",
  startDate: "a start date",
  endDate: "an end date",
  dayPart: "a full day, the morning or the afternoon",
};

function describe(problem: ShownProblem): string {
  switch (problem.kind) {
    case "MISSING_DETAIL":
      return `Choose ${DETAIL_NAMES[problem.field]}.`;
    case "INVALID_DETAIL":
      return `Choose ${DETAIL_NAMES[problem.field]} again: the value entered is not valid.`;
    case "REASON_TOO_LONG":
      return `The reason has ${problem.length} characters. Shorten it to ${problem.maxLength} or fewer.`;
    case "END_BEFORE_START":
      return "The end date is before the start date.";
    case "HALF_DAY_OVER_SEVERAL_DATES":
      return "A morning or an afternoon is only possible for a single date.";
    case "STARTS_TOO_EARLY":
      return problem.leaveType === "SICK"
        ? `Sick leave can start at most 7 days before today. The earliest start date is ${formatDate(problem.earliestDate)}.`
        : `${LEAVE_TYPE_LABELS[problem.leaveType]} leave cannot start before today, ${formatDate(problem.earliestDate)}.`;
    case "STARTS_TOO_LATE":
      return `Leave can start at most 12 months ahead. The latest start date is ${formatDate(problem.latestDate)}.`;
    case "NO_LEAVE_DAYS":
      return "These dates contain no leave days, because weekends and federal holidays do not count.";
    case "OVERLAP":
      return `These dates overlap a request that you already have: ${problem.requests
        .map(
          (request) =>
            `${LEAVE_TYPE_LABELS[request.leaveType]} leave, ${formatPeriod(request)}`,
        )
        .join("; ")}.`;
    case "NOT_ENOUGH_BALANCE":
      return `Not enough ${LEAVE_TYPE_LABELS[problem.leaveType]} leave: ${formatDays(problem.requestedHalfDays)} requested, ${formatDays(problem.availableHalfDays)} available.`;
    case "NOT_SIGNED_IN":
      return "You are not signed in any more.";
    case "USER_SWITCHED":
      return "Another person signed in in another window. Reload this page before you try again.";
    case "NOT_SAVED":
      return "Something went wrong and nothing was saved. Try again.";
    case "NO_ANSWER":
      return "LeaveFlow did not answer. Reload My requests and check before you try again.";
    case "NOT_FOUND":
      return "This request was not found among your requests.";
    case "NO_LONGER_PENDING":
      return "This request was withdrawn, so it can no longer be changed or withdrawn. Reload My requests to see it.";
    case "OUTDATED_VERSION":
      return "This request has changed since you opened it. Reload this page to see the current details, then make your change again.";
  }
}

export function ProblemMessages({
  action,
  problems,
}: {
  action: AttemptedAction;
  problems: ShownProblem[];
}) {
  const isUnknown = problems.some((problem) => problem.kind === "NO_ANSWER");
  return (
    <div
      role="alert"
      className="rounded border border-red-700 p-4 dark:border-red-400"
    >
      <p className="font-semibold">{(isUnknown ? UNKNOWN : REFUSED)[action]}</p>
      <ul className="mt-2 list-disc pl-5">
        {problems.map((problem, index) => (
          <li key={index}>
            {describe(problem)}{" "}
            {problem.kind === "NOT_SIGNED_IN" && <SignInLink />}
          </li>
        ))}
      </ul>
    </div>
  );
}
