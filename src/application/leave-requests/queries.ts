import { getCurrentPerson } from "@/application/sign-in/current-person";
import { getPrisma } from "@/data/prisma";
import { getOwnRequest } from "./change-request";
import { listOwnRequests } from "./list-own-requests";
import { listTeamRequests } from "./list-team-requests";

// What pages read, for the person signed in in this browser. These are not server
// actions, so the browser cannot call them directly.

export async function getMyRequests() {
  const user = await getCurrentPerson();
  return listOwnRequests({ prisma: getPrisma(), user });
}

export async function getMyRequest(id: string) {
  const user = await getCurrentPerson();
  return getOwnRequest({ prisma: getPrisma(), user, id });
}

export async function getTeamRequests() {
  const user = await getCurrentPerson();
  return listTeamRequests({ prisma: getPrisma(), user });
}
