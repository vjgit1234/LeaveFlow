import type { Person } from "@/application/people/person";
import {
  findOwnRequest,
  findPendingRequests,
  updatePendingRequest,
} from "@/data/leave-requests";
import type { CalendarDate } from "@/domain/leave/calendar-date";
import { countHalfDaysUsed } from "@/domain/leave/leave-days";
import { checkRequest } from "@/domain/leave/request-rules";
import type { PrismaClient } from "@/generated/prisma/client";
import { logUnexpectedError } from "@/application/log-unexpected-error";
import { parseDetails } from "./parse-details";
import { toOwnRequestView, type RequestResult } from "./views";

/** One of the current user's own requests, to fill in the form. */
export async function getOwnRequest({
  prisma,
  user,
  id,
}: {
  prisma: PrismaClient;
  user: Person | null;
  id: string;
}): Promise<RequestResult> {
  if (!user) {
    return { ok: false, problems: [{ kind: "NOT_SIGNED_IN" }] };
  }
  const request = await findOwnRequest(prisma, user.id, id);
  return request
    ? { ok: true, request: toOwnRequestView(request) }
    : { ok: false, problems: [{ kind: "NOT_FOUND" }] };
}

/**
 * Saves new details for the current user's own Pending request, or explains
 * why they are refused and leaves the request as it was (FR-016).
 */
export async function changeRequest({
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
  // Only compared: the owner is always the current user (R2).
  if (form.get("formUserId") !== user.id) {
    return { ok: false, problems: [{ kind: "USER_SWITCHED" }] };
  }
  const id = form.get("requestId");
  if (typeof id !== "string") {
    return { ok: false, problems: [{ kind: "NOT_FOUND" }] };
  }
  const parsed = parseDetails(form);

  try {
    // Reading, checking and writing together, as when submitting (R8).
    return await prisma.$transaction(async (tx): Promise<RequestResult> => {
      const original = await findOwnRequest(tx, user.id, id);
      if (!original) {
        return { ok: false, problems: [{ kind: "NOT_FOUND" }] };
      }
      if (original.status !== "PENDING") {
        return { ok: false, problems: [{ kind: "NO_LONGER_PENDING" }] };
      }
      if (form.get("version") !== String(original.version)) {
        return { ok: false, problems: [{ kind: "OUTDATED_VERSION" }] };
      }

      const problems = [
        ...parsed.problems,
        ...checkRequest(parsed.details, {
          today,
          pendingRequests: await findPendingRequests(tx, user.id),
          original,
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
      const changed = await updatePendingRequest(
        tx,
        { id, employeeId: user.id, version: original.version },
        {
          ...period,
          leaveType,
          halfDaysUsed: countHalfDaysUsed(period),
          reason,
        },
      );
      return changed
        ? { ok: true, request: toOwnRequestView(changed) }
        : { ok: false, problems: [{ kind: "OUTDATED_VERSION" }] };
    });
  } catch (error) {
    logUnexpectedError("Changing a leave request failed", error);
    return { ok: false, problems: [{ kind: "NOT_SAVED" }] };
  }
}
