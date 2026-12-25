"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { findStandInUser, STAND_IN_USER_COOKIE } from "./stand-in-users";

/** Stores the chosen stand-in user in a cookie (R1). */
export async function chooseStandInUser(formData: FormData): Promise<void> {
  const id = formData.get("userId");
  const user = findStandInUser(typeof id === "string" ? id : null);
  if (!user) {
    throw new Error("Unknown stand-in user.");
  }
  const cookieStore = await cookies();
  cookieStore.set(STAND_IN_USER_COOKIE, user.id, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
  });
  // Discard pages already loaded for the previous user.
  revalidatePath("/", "layout");
}
