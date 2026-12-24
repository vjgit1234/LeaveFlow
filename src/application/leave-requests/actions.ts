"use server";

import { revalidatePath } from "next/cache";
import { getCurrentStandInUser } from "@/application/stand-in-users";
import { getPrisma } from "@/data/prisma";
import { todayInUsEastern } from "@/domain/leave/calendar-date";
import { submitRequest } from "./submit-request";
import type { RequestResult } from "./views";

export async function submitRequestAction(
  form: FormData,
): Promise<RequestResult> {
  const result = await submitRequest({
    prisma: getPrisma(),
    user: await getCurrentStandInUser(),
    form,
    today: todayInUsEastern(new Date()),
  });
  if (result.ok) {
    revalidatePath("/requests");
    revalidatePath("/team-requests");
  }
  return result;
}
