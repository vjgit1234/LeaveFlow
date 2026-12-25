import { changeRequest } from "@/application/leave-requests/change-request";
import { submitRequest } from "@/application/leave-requests/submit-request";
import type { OwnRequestView } from "@/application/leave-requests/views";
import { withdrawRequest } from "@/application/leave-requests/withdraw-request";
import { findStandInUser } from "@/application/stand-in-users";
import type { PrismaClient } from "@/generated/prisma/client";

/** A Monday. March and April 2027 have no federal holidays. */
export const TODAY = "2027-03-01";

/** A valid request for Annual leave on one day, with changes. */
export function requestForm(
  userId: string,
  changes: Record<string, string> = {},
): FormData {
  const form = new FormData();
  const values = {
    formUserId: userId,
    leaveType: "ANNUAL",
    startDate: "2027-03-08",
    endDate: "2027-03-08",
    dayPart: "FULL",
    reason: "",
    ...changes,
  };
  for (const [name, value] of Object.entries(values)) {
    form.set(name, value);
  }
  return form;
}

/** Submits as a stand-in user, from a form opened for that user. */
export function submitAs(
  prisma: PrismaClient,
  userId: string,
  changes: Record<string, string> = {},
) {
  return submitRequest({
    prisma,
    user: findStandInUser(userId),
    form: requestForm(userId, changes),
    today: TODAY,
  });
}

/** Submits a request that must be accepted, and returns it. */
export async function recordAs(
  prisma: PrismaClient,
  userId: string,
  changes: Record<string, string> = {},
): Promise<OwnRequestView> {
  const result = await submitAs(prisma, userId, changes);
  if (!result.ok) {
    throw new Error(`Not recorded: ${JSON.stringify(result.problems)}`);
  }
  return result.request;
}

/** Changes a request from a form filled in with the given version of it. */
export function changeAs(
  prisma: PrismaClient,
  userId: string,
  request: OwnRequestView,
  changes: Record<string, string> = {},
  today = TODAY,
) {
  return changeRequest({
    prisma,
    user: findStandInUser(userId),
    form: requestForm(userId, {
      requestId: request.id,
      version: String(request.version),
      leaveType: request.leaveType,
      startDate: request.startDate,
      endDate: request.endDate,
      dayPart: request.dayPart,
      reason: request.reason ?? "",
      ...changes,
    }),
    today,
  });
}

export function withdrawAs(
  prisma: PrismaClient,
  userId: string,
  requestId: string,
  formUserId = userId,
) {
  const form = new FormData();
  form.set("formUserId", formUserId);
  form.set("requestId", requestId);
  return withdrawRequest({ prisma, user: findStandInUser(userId), form });
}
