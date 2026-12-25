"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { changeRequestAction } from "@/application/leave-requests/actions";
import type { OwnRequestView } from "@/application/leave-requests/views";
import { RequestDetails } from "./request-details";
import { RequestForm } from "./request-form";

/** The filled-in form, then the saved details. */
export function ChangeRequest({
  userId,
  userName,
  request,
}: {
  userId: string;
  userName: string;
  request: OwnRequestView;
}) {
  // New for each visit through a link, so the form starts from the current
  // details although Next.js keeps hidden pages alive.
  const { bfcacheId } = useRouter();

  return (
    <RequestForm
      key={bfcacheId}
      userId={userId}
      userName={userName}
      original={request}
      submitAction={changeRequestAction}
      renderSuccess={(changed) => (
        <div className="flex flex-col gap-4">
          <div role="status">
            <h2 className="text-lg font-semibold">Your change was saved.</h2>
            <RequestDetails request={changed} />
          </div>
          <Link href="/requests" className="self-start underline">
            Back to my requests
          </Link>
        </div>
      )}
    />
  );
}
