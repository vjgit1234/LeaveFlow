import {
  isFromAnotherSite,
  startGoogleSignIn,
} from "@/application/sign-in/requests";
import { pageToOpen } from "@/domain/sign-in/rules";

export async function POST(request: Request): Promise<Response> {
  if (isFromAnotherSite(request)) {
    return new Response(null, { status: 403 });
  }
  const next = pageToOpen((await request.formData()).get("next"));
  const location =
    (await startGoogleSignIn(next)) ??
    `/sign-in?${new URLSearchParams({ problem: "unavailable", next })}`;
  return new Response(null, { status: 303, headers: { location } });
}
