import { submitRequest } from "@/application/leave-requests/submit-request";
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
