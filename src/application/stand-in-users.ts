import { cookies } from "next/headers";

// Fictional people used instead of sign-in during the pilot. This is NOT
// authentication: anyone who can open the application can act as any of them.
// Use with fictional data only (specs/003-submit-leave-request, R1).

export type StandInRole = "EMPLOYEE" | "MANAGER";

export interface StandInUser {
  id: string;
  name: string;
  role: StandInRole;
}

export const STAND_IN_USER_COOKIE = "leaveflow_stand_in_user";

export const STAND_IN_USERS: readonly StandInUser[] = [
  { id: "employee-1", name: "Avery Example", role: "EMPLOYEE" },
  { id: "employee-2", name: "Blake Sample", role: "EMPLOYEE" },
  { id: "employee-3", name: "Casey Placeholder", role: "EMPLOYEE" },
  { id: "manager-1", name: "Morgan Specimen", role: "MANAGER" },
];

/** Finds a user by ID. The role always comes from the list above. */
export function findStandInUser(
  id: string | null | undefined,
): StandInUser | null {
  return STAND_IN_USERS.find((user) => user.id === id) ?? null;
}

/** The user chosen in this browser, or null when none is chosen. */
export async function getCurrentStandInUser(): Promise<StandInUser | null> {
  const cookieStore = await cookies();
  return findStandInUser(cookieStore.get(STAND_IN_USER_COOKIE)?.value);
}
