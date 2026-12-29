import type { Metadata } from "next";
import { Suspense } from "react";
import {
  formatDays,
  formatPeriod,
  LEAVE_TYPE_LABELS,
  STATUS_LABELS,
} from "@/app/_components/leave-format";
import { requirePerson } from "@/app/_components/require-person";
import { getTeamRequests } from "@/application/leave-requests/queries";

export const metadata: Metadata = { title: "Employees' requests – LeaveFlow" };

async function TeamRequests() {
  await requirePerson("/team-requests");
  const result = await getTeamRequests();
  if (!result.ok) {
    return <p>Only the manager can see the employees&apos; requests.</p>;
  }
  if (result.requests.length === 0) {
    return <p>The employees have no leave requests.</p>;
  }
  return (
    <ul aria-label="Employees' requests" className="flex flex-col gap-4">
      {result.requests.map((request, index) => (
        <li
          key={index}
          className="rounded border border-zinc-300 p-4 dark:border-zinc-700"
        >
          <h2 className="font-semibold">{request.employeeName}</h2>
          <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
            <dt>Leave type</dt>
            <dd>{LEAVE_TYPE_LABELS[request.leaveType]}</dd>
            <dt>Dates</dt>
            <dd>{formatPeriod(request)}</dd>
            <dt>Days used</dt>
            <dd>{formatDays(request.halfDaysUsed)}</dd>
            <dt>Status</dt>
            <dd>{STATUS_LABELS[request.status]}</dd>
          </dl>
        </li>
      ))}
    </ul>
  );
}

export default function TeamRequestsPage() {
  return (
    <main className="mx-auto w-full max-w-xl p-4 sm:p-8">
      <h1 className="mb-6 text-2xl font-semibold">Employees&apos; requests</h1>
      <Suspense fallback={<p>Loading…</p>}>
        <TeamRequests />
      </Suspense>
    </main>
  );
}
