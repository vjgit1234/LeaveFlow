import {
  formatDate,
  formatDays,
  formatPeriod,
  LEAVE_TYPE_LABELS,
} from "@/app/_components/leave-format";
import type { RequestProblem } from "@/application/leave-requests/views";

/** NO_ANSWER: the browser got no reply, so the outcome is not known. */
export type ShownProblem = RequestProblem | { kind: "NO_ANSWER" };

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
    case "NO_USER":
      return "Choose who you are acting as in the menu at the top, then submit again.";
    case "USER_SWITCHED":
      return "The person you are acting as was changed in another window. Reload this page before you submit.";
    case "NOT_SAVED":
      return "Something went wrong and nothing was saved. Try again.";
    case "NO_ANSWER":
      return "LeaveFlow did not answer. Check My requests before you submit again.";
  }
}

export function ProblemMessages({ problems }: { problems: ShownProblem[] }) {
  const isUnknown = problems.some((problem) => problem.kind === "NO_ANSWER");
  return (
    <div
      role="alert"
      className="rounded border border-red-700 p-4 dark:border-red-400"
    >
      <p className="font-semibold">
        {isUnknown
          ? "Your request may not have been submitted."
          : "Your request was not submitted."}
      </p>
      <ul className="mt-2 list-disc pl-5">
        {problems.map((problem, index) => (
          <li key={index}>{describe(problem)}</li>
        ))}
      </ul>
    </div>
  );
}
