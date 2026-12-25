"use client";

import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { useNewRequestLink } from "@/app/_components/new-request-link";
import { submitRequestAction } from "@/application/leave-requests/actions";
import type { OwnRequestView } from "@/application/leave-requests/views";
import { RequestDetails } from "./request-details";
import { RequestForm } from "./request-form";

function Confirmation({
  request,
  onStartAgain,
}: {
  request: OwnRequestView;
  onStartAgain: () => void;
}) {
  useNewRequestLink(onStartAgain);
  return (
    <div className="flex flex-col gap-4">
      <div role="status">
        <h2 className="text-lg font-semibold">Your request was submitted.</h2>
        <RequestDetails request={request} />
      </div>
      <button
        type="button"
        onClick={onStartAgain}
        className="self-start underline"
      >
        Submit another request
      </button>
    </div>
  );
}

/** The empty form, then the confirmation. */
export function NewRequest({
  userId,
  userName,
}: {
  userId: string;
  userName: string;
}) {
  // Next.js keeps hidden pages alive. This ID is new for each visit through a
  // link, so an earlier confirmation or entry does not reappear.
  const { bfcacheId } = useRouter();
  const [formNumber, setFormNumber] = useState(1);
  const startAgain = useCallback(
    () => setFormNumber((current) => current + 1),
    [],
  );

  return (
    <RequestForm
      key={`${bfcacheId}-${formNumber}`}
      userId={userId}
      userName={userName}
      submitAction={submitRequestAction}
      renderSuccess={(request) => (
        <Confirmation request={request} onStartAgain={startAgain} />
      )}
    />
  );
}
