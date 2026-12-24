import {
  formatDays,
  formatPeriod,
  LEAVE_TYPE_LABELS,
  STATUS_LABELS,
} from "@/app/_components/leave-format";
import type { OwnRequestView } from "@/application/leave-requests/views";

export function RequestDetails({ request }: { request: OwnRequestView }) {
  return (
    <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
      <dt>Leave type</dt>
      <dd>{LEAVE_TYPE_LABELS[request.leaveType]}</dd>
      <dt>Dates</dt>
      <dd>{formatPeriod(request)}</dd>
      <dt>Days used</dt>
      <dd>{formatDays(request.halfDaysUsed)}</dd>
      <dt>Status</dt>
      <dd>{STATUS_LABELS[request.status]}</dd>
      {request.reason && (
        <>
          <dt>Reason</dt>
          <dd className="min-w-0 whitespace-pre-wrap wrap-anywhere">
            {request.reason}
          </dd>
        </>
      )}
    </dl>
  );
}
