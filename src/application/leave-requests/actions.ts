"use server";

import { revalidatePath } from "next/cache";
import { getCurrentStandInUser } from "@/application/stand-in-users";
import { getPrisma } from "@/data/prisma";
import { todayInUsEastern } from "@/domain/leave/calendar-date";
import { changeRequest } from "./change-request";
import { submitRequest } from "./submit-request";
import type { RequestResult } from "./views";
import { withdrawRequest } from "./withdraw-request";

function refreshPagesAfter(result: RequestResult): RequestResult {
  if (result.ok) {
    revalidatePath("/requests");
    revalidatePath("/requests/[id]/edit", "page");
    revalidatePath("/team-requests");
  }
  return result;
}

export async function submitRequestAction(
  form: FormData,
): Promise<RequestResult> {
  return refreshPagesAfter(
    await submitRequest({
      prisma: getPrisma(),
      user: await getCurrentStandInUser(),
      form,
      today: todayInUsEastern(new Date()),
    }),
  );
}

export async function changeRequestAction(
  form: FormData,
): Promise<RequestResult> {
  return refreshPagesAfter(
    await changeRequest({
      prisma: getPrisma(),
      user: await getCurrentStandInUser(),
      form,
      today: todayInUsEastern(new Date()),
    }),
  );
}

export async function withdrawRequestAction(
  form: FormData,
): Promise<RequestResult> {
  return refreshPagesAfter(
    await withdrawRequest({
      prisma: getPrisma(),
      user: await getCurrentStandInUser(),
      form,
    }),
  );
}
