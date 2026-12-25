import { describe, expect, it } from "vitest";
import { findStandInUser, STAND_IN_USERS } from "@/application/stand-in-users";

describe("stand-in users (FR-001)", () => {
  it("provides three employees and one manager with different IDs", () => {
    const roles = STAND_IN_USERS.map((user) => user.role).sort();
    expect(roles).toEqual(["EMPLOYEE", "EMPLOYEE", "EMPLOYEE", "MANAGER"]);
    expect(new Set(STAND_IN_USERS.map((user) => user.id)).size).toBe(4);
  });

  it("finds a known user with the role from the list", () => {
    expect(findStandInUser("manager-1")?.role).toBe("MANAGER");
    expect(findStandInUser("employee-1")?.role).toBe("EMPLOYEE");
  });

  it.each([undefined, null, "", "employee-99", "MANAGER"])(
    "finds nobody for %j",
    (id) => {
      expect(findStandInUser(id)).toBeNull();
    },
  );
});
