import type { Person } from "@/application/people/person";

/** Stand-in users to offer on the sign-in page: none in production (FR-006). */
export async function listStandInUsers(): Promise<readonly Person[]> {
  if (process.env.NODE_ENV === "production") {
    return [];
  }
  return (await import("@/application/stand-in-users")).STAND_IN_USERS;
}

export async function findStandInPerson(id: unknown): Promise<Person | null> {
  return (await listStandInUsers()).find((user) => user.id === id) ?? null;
}
