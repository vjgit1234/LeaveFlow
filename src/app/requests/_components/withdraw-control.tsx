"use client";

import { useActionState, useLayoutEffect, useState } from "react";
import { withdrawRequestAction } from "@/application/leave-requests/actions";
import { ProblemMessages, type ShownProblem } from "./problem-messages";

function Confirmation({
  userId,
  requestId,
  onDecline,
}: {
  userId: string;
  requestId: string;
  onDecline: () => void;
}) {
  const [problems, formAction, isWithdrawing] = useActionState(
    async (_previous: unknown, form: FormData): Promise<ShownProblem[]> => {
      try {
        const result = await withdrawRequestAction(form);
        return result.ok ? [] : result.problems;
      } catch {
        return [{ kind: "NO_ANSWER" }];
      }
    },
    [],
  );

  return (
    <form action={formAction} className="flex basis-full flex-col gap-3">
      {problems.length > 0 && (
        <ProblemMessages action="WITHDRAW" problems={problems} />
      )}
      <input type="hidden" name="formUserId" value={userId} />
      <input type="hidden" name="requestId" value={requestId} />
      <p>Withdraw this request? This cannot be undone.</p>
      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={isWithdrawing}
          className="rounded bg-foreground px-4 py-1 text-background disabled:opacity-60"
        >
          {isWithdrawing ? "Withdrawing…" : "Yes, withdraw"}
        </button>
        <button
          type="button"
          autoFocus
          disabled={isWithdrawing}
          onClick={onDecline}
          className="rounded border border-zinc-400 px-4 py-1 disabled:opacity-60"
        >
          No, keep it
        </button>
      </div>
    </form>
  );
}

/** Withdraws a request after asking for confirmation (FR-017). */
export function WithdrawControl({
  userId,
  requestId,
  description,
}: {
  /** The person whom this control was shown to (R2). */
  userId: string;
  requestId: string;
  /** Names the request for people who use a screen reader. */
  description: string;
}) {
  const [isConfirming, setIsConfirming] = useState(false);

  // Next.js keeps hidden pages alive. Do not come back to an open question.
  useLayoutEffect(() => () => setIsConfirming(false), []);

  return isConfirming ? (
    <Confirmation
      userId={userId}
      requestId={requestId}
      onDecline={() => setIsConfirming(false)}
    />
  ) : (
    <button
      type="button"
      onClick={() => setIsConfirming(true)}
      aria-label={`Withdraw ${description}`}
      className="underline"
    >
      Withdraw
    </button>
  );
}
