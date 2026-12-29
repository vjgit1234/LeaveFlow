import type { Person } from "@/application/people/person";

// Fictional people for development and automated tests. This is NOT
// authentication. Import this file only with import() inside a check that
// NODE_ENV is not "production": Next.js then leaves it out of the production
// build, which `npm run check:build` confirms (specs/005-sign-in, R8).

export const STAND_IN_USERS: readonly Person[] = [
  { id: "employee-1", name: "Avery Example", role: "EMPLOYEE" },
  { id: "employee-2", name: "Blake Sample", role: "EMPLOYEE" },
  { id: "employee-3", name: "Casey Placeholder", role: "EMPLOYEE" },
  { id: "manager-1", name: "Morgan Specimen", role: "MANAGER" },
];

/** Finds a user by ID. The role always comes from the list above. */
export function findStandInUser(id: string | null | undefined): Person | null {
  return STAND_IN_USERS.find((user) => user.id === id) ?? null;
}
