import { isFromAnotherSite, signOutHere } from "@/application/sign-in/requests";

export async function POST(request: Request): Promise<Response> {
  if (isFromAnotherSite(request)) {
    return new Response(null, { status: 403 });
  }
  await signOutHere();
  return new Response(null, { status: 303, headers: { location: "/sign-in" } });
}
