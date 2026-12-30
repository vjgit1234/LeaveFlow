"use client";

import {
  startTransition,
  useActionState,
  useId,
  useState,
  type SyntheticEvent,
} from "react";
import {
  DAY_PART_LABELS,
  formatDays,
  LEAVE_TYPE_LABELS,
} from "@/app/_components/leave-format";
import type {
  OwnRequestView,
  RequestResult,
} from "@/application/leave-requests/views";
import type { LeaveType } from "@/domain/leave/balances";
import { isCalendarDate } from "@/domain/leave/calendar-date";
import { countHalfDaysUsed, type DayPart } from "@/domain/leave/leave-days";
import { ProblemMessages, type ShownProblem } from "./problem-messages";

const LEAVE_TYPES: LeaveType[] = ["ANNUAL", "SICK", "UNPAID"];
const DAY_PARTS: DayPart[] = ["FULL", "MORNING", "AFTERNOON"];

const fieldClass =
  "rounded border border-zinc-400 bg-background px-3 py-2 w-full";

function DaysUsed({
  startDate,
  endDate,
  dayPart,
}: {
  startDate: string;
  endDate: string;
  dayPart: DayPart | null;
}) {
  const canCount =
    isCalendarDate(startDate) &&
    isCalendarDate(endDate) &&
    startDate <= endDate &&
    dayPart !== null;
  return (
    <p aria-live="polite">
      Days used:{" "}
      {canCount ? (
        <strong>
          {formatDays(countHalfDaysUsed({ startDate, endDate, dayPart }))}
        </strong>
      ) : (
        "shown when the dates are complete"
      )}
      <span className="block text-sm text-zinc-600 dark:text-zinc-400">
        Weekends and federal holidays do not count.
      </span>
    </p>
  );
}

export function RequestForm({
  userId,
  userName,
  original: currentOriginal,
  submitAction,
  renderSuccess,
}: {
  /** The person whom this form was opened for (R2). */
  userId: string;
  /** Shown on the form, because another window can sign someone else in. */
  userName: string;
  /** The request to change; none for a new request. */
  original?: OwnRequestView;
  submitAction: (form: FormData) => Promise<RequestResult>;
  renderSuccess: (request: OwnRequestView) => React.ReactNode;
}) {
  const id = useId();
  // Keep the version that these entries were loaded from, even if the page
  // refreshes behind the form. Otherwise old entries could be saved over a
  // newer change (FR-021).
  const [original] = useState(currentOriginal);
  const [leaveType, setLeaveType] = useState<string>(original?.leaveType ?? "");
  const [startDate, setStartDate] = useState(original?.startDate ?? "");
  const [endDate, setEndDate] = useState(original?.endDate ?? "");
  const [chosenDayPart, setChosenDayPart] = useState<DayPart | null>(
    original && original.startDate === original.endDate
      ? original.dayPart
      : null,
  );
  const [reason, setReason] = useState(original?.reason ?? "");

  const [result, formAction, isSubmitting] = useActionState(
    async (
      _previous: unknown,
      form: FormData,
    ): Promise<RequestResult | { ok: false; problems: ShownProblem[] }> => {
      try {
        return await submitAction(form);
      } catch {
        return { ok: false, problems: [{ kind: "NO_ANSWER" }] };
      }
    },
    null,
  );

  // Half days are only for a single date (FR-003).
  const isSingleDate = startDate !== "" && startDate === endDate;
  const dayPart = isSingleDate ? chosenDayPart : "FULL";

  function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
    // Submitting this way keeps the entries, which React would otherwise
    // reset after the action (AS-2.3).
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    startTransition(() => formAction(form));
  }

  if (result?.ok) {
    return renderSuccess(result.request);
  }

  return (
    <form
      action={formAction}
      onSubmit={handleSubmit}
      className="flex flex-col gap-5"
    >
      <p>
        {original ? "Changing as" : "Submitting as"} <strong>{userName}</strong>
      </p>
      {result && (
        <ProblemMessages
          action={original ? "CHANGE" : "SUBMIT"}
          problems={result.problems}
        />
      )}
      <input type="hidden" name="formUserId" value={userId} />
      {original && (
        <>
          <input type="hidden" name="requestId" value={original.id} />
          <input type="hidden" name="version" value={original.version} />
        </>
      )}

      <div>
        <label htmlFor={`${id}-type`}>Leave type</label>
        <select
          id={`${id}-type`}
          name="leaveType"
          value={leaveType}
          onChange={(event) => setLeaveType(event.target.value)}
          className={fieldClass}
        >
          <option value="">Choose a leave type</option>
          {LEAVE_TYPES.map((type) => (
            <option key={type} value={type}>
              {LEAVE_TYPE_LABELS[type]}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor={`${id}-start`}>Start date</label>
          <input
            id={`${id}-start`}
            type="date"
            name="startDate"
            value={startDate}
            onChange={(event) => setStartDate(event.target.value)}
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor={`${id}-end`}>End date</label>
          <input
            id={`${id}-end`}
            type="date"
            name="endDate"
            value={endDate}
            onChange={(event) => setEndDate(event.target.value)}
            className={fieldClass}
          />
        </div>
      </div>

      {isSingleDate ? (
        <fieldset>
          <legend>How much of the day?</legend>
          <div className="flex flex-wrap gap-x-5 gap-y-2 pt-1">
            {DAY_PARTS.map((part) => (
              <label key={part} className="flex items-center gap-2">
                <input
                  type="radio"
                  name="dayPart"
                  value={part}
                  checked={chosenDayPart === part}
                  onChange={() => setChosenDayPart(part)}
                />
                {DAY_PART_LABELS[part]}
              </label>
            ))}
          </div>
        </fieldset>
      ) : (
        <input type="hidden" name="dayPart" value="FULL" />
      )}

      <DaysUsed startDate={startDate} endDate={endDate} dayPart={dayPart} />

      <div>
        <label htmlFor={`${id}-reason`}>Reason (optional)</label>
        <textarea
          id={`${id}-reason`}
          name="reason"
          rows={3}
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          aria-describedby={`${id}-reason-note`}
          className={fieldClass}
        />
        <p
          id={`${id}-reason-note`}
          className="text-sm text-zinc-600 dark:text-zinc-400"
        >
          Up to 500 characters. Please do not enter medical details. Only you
          can see the reason.
        </p>
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="self-start rounded bg-foreground px-5 py-2 text-background disabled:opacity-60"
      >
        {original
          ? isSubmitting
            ? "Saving…"
            : "Save changes"
          : isSubmitting
            ? "Submitting…"
            : "Submit request"}
      </button>
    </form>
  );
}
