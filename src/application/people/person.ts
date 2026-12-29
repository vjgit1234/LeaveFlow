export type Role = "EMPLOYEE" | "MANAGER";

/** Someone who may use LeaveFlow. */
export interface Person {
  id: string;
  name: string;
  role: Role;
}
