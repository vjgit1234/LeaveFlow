import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import {
  formatPeriod,
  LEAVE_TYPE_LABELS,
} from "@/app/_components/leave-format";
import { requirePerson } from "@/app/_components/require-person";
import { getMyRequests } from "@/application/leave-requests/queries";
import { RequestDetails } from "./_components/request-details";
import { WithdrawControl } from "./_components/withdraw-control";

export const metadata: Metadata = { title: "My requests – LeaveFlow" };

async function MyRequests() {
  const user = await requirePerson("/requests");
  const result = await getMyRequests();
  if (!result.ok) {
    // The sign-in ended just now.
    redirect("/sign-in?next=/requests");
  }
  const owner = (
    <p className="mb-6">
      Requests of <strong>{user.name}</strong>
    </p>
  );
  if (result.requests.length === 0) {
    return (
      <>
        {owner}
        <p>You have no leave requests.</p>
      </>
    );
  }
  return (
    <>
      {owner}
      <ul aria-label="My requests" className="flex flex-col gap-4">
        {result.requests.map((request) => {
          const description = `${LEAVE_TYPE_LABELS[request.leaveType]} leave, ${formatPeriod(request)}`;
          return (
            <li
              key={request.id}
              className="rounded border border-zinc-300 px-4 pt-1 pb-4 dark:border-zinc-700"
            >
              <RequestDetails request={request} />
              {request.status === "PENDING" && (
                <div className="mt-3 flex flex-wrap gap-4">
                  <Link
                    href={`/requests/${request.id}/edit`}
                    aria-label={`Change ${description}`}
                    className="underline"
                  >
                    Change
                  </Link>
                  <WithdrawControl
                    userId={user.id}
                    requestId={request.id}
                    description={description}
                  />
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}

export default function MyRequestsPage() {
  return (
    <main className="mx-auto w-full max-w-xl p-4 sm:p-8">
      <h1 className="mb-6 text-2xl font-semibold">My requests</h1>
      <Suspense fallback={<p>Loading…</p>}>
        <MyRequests />
      </Suspense>
    </main>
  );
}
