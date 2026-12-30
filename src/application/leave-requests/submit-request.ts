import type { Person } from "@/application/people/person";
import { createRequest, findPendingRequests } from "@/data/leave-requests";
import type { CalendarDate } from "@/domain/leave/calendar-date";
import { countHalfDaysUsed } from "@/domain/leave/leave-days";
import { checkRequest } from "@/domain/leave/request-rules";
import type { PrismaClient } from "@/generated/prisma/client";
import { logUnexpectedError } from "@/application/log-unexpected-error";
import { parseDetails } from "./parse-details";
import { toOwnRequestView, type RequestResult } from "./views";

/** Records a request for the current user, or explains why it is refused. */
export async function submitRequest({
  prisma,
  user,
  form,
  today,
}: {
  prisma: PrismaClient;
  user: Person | null;
  form: FormData;
  today: CalendarDate;
}): Promise<RequestResult> {
  if (!user) {
    return { ok: false, problems: [{ kind: "NOT_SIGNED_IN" }] };
  }
  // Only compared: the request always belongs to the current user (R2).
  if (form.get("formUserId") !== user.id) {
    return { ok: false, problems: [{ kind: "USER_SWITCHED" }] };
  }
  const parsed = parseDetails(form);

  try {
    // Reading, checking and writing together keeps simultaneous requests from
    // overlapping or exceeding the balance (R8).
    return await prisma.$transaction(async (tx): Promise<RequestResult> => {
      const problems = [
        ...parsed.problems,
        ...checkRequest(parsed.details, {
          today,
          pendingRequests: await findPendingRequests(tx, user.id),
        }),
      ];
      const { leaveType, startDate, endDate, dayPart, reason } = parsed.details;
      if (
        problems.length > 0 ||
        !leaveType ||
        !startDate ||
        !endDate ||
        !dayPart
      ) {
        return { ok: false, problems };
      }
      const period = { startDate, endDate, dayPart };
      const request = await createRequest(tx, {
        ...period,
        employeeId: user.id,
        leaveType,
        halfDaysUsed: countHalfDaysUsed(period),
        reason,
      });
      return { ok: true, request: toOwnRequestView(request) };
    });
  } catch (error) {
    logUnexpectedError("Submitting a leave request failed", error);
    return { ok: false, problems: [{ kind: "NOT_SAVED" }] };
  }
}
