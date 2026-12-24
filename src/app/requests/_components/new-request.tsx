"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  formatDays,
  formatPeriod,
  LEAVE_TYPE_LABELS,
} from "@/app/_components/leave-format";
import { submitRequestAction } from "@/application/leave-requests/actions";
import { RequestForm } from "./request-form";

/** The empty form, then the confirmation. */
export function NewRequest({ userId }: { userId: string }) {
  // Next.js keeps hidden pages alive. This ID is new for each visit through a
  // link, so an earlier confirmation or entry does not reappear.
  const { bfcacheId } = useRouter();
  const [formNumber, setFormNumber] = useState(1);

  return (
    <RequestForm
      key={`${bfcacheId}-${formNumber}`}
      userId={userId}
      submitAction={submitRequestAction}
      renderSuccess={(request) => (
        <div className="flex flex-col gap-4">
          <div role="status">
            <h2 className="text-lg font-semibold">
              Your request was submitted.
            </h2>
            <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
              <dt>Leave type</dt>
              <dd>{LEAVE_TYPE_LABELS[request.leaveType]}</dd>
              <dt>Dates</dt>
              <dd>{formatPeriod(request)}</dd>
              <dt>Days used</dt>
              <dd>{formatDays(request.halfDaysUsed)}</dd>
              <dt>Status</dt>
              <dd>{request.status === "PENDING" ? "Pending" : "Withdrawn"}</dd>
            </dl>
          </div>
          <button
            type="button"
            onClick={() => setFormNumber((current) => current + 1)}
            className="self-start underline"
          >
            Submit another request
          </button>
        </div>
      )}
    />
  );
}
