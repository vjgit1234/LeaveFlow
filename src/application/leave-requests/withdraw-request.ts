import type { Person } from "@/application/people/person";
import { findOwnRequest, withdrawPendingRequest } from "@/data/leave-requests";
import type { PrismaClient } from "@/generated/prisma/client";
import { logUnexpectedError } from "@/application/log-unexpected-error";
import { toOwnRequestView, type RequestResult } from "./views";

/** Withdraws the current user's own Pending request and keeps its record. */
export async function withdrawRequest({
  prisma,
  user,
  form,
}: {
  prisma: PrismaClient;
  user: Person | null;
  form: FormData;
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

  try {
    return await prisma.$transaction(async (tx): Promise<RequestResult> => {
      if (!(await findOwnRequest(tx, user.id, id))) {
        return { ok: false, problems: [{ kind: "NOT_FOUND" }] };
      }
      const withdrawn = await withdrawPendingRequest(tx, {
        id,
        employeeId: user.id,
      });
      return withdrawn
        ? { ok: true, request: toOwnRequestView(withdrawn) }
        : { ok: false, problems: [{ kind: "NO_LONGER_PENDING" }] };
    });
  } catch (error) {
    logUnexpectedError("Withdrawing a leave request failed", error);
    return { ok: false, problems: [{ kind: "NOT_SAVED" }] };
  }
}
