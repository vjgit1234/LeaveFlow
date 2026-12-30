import { finishGoogleSignIn } from "@/application/sign-in/requests";

/** Google leads people back to this address. */
export async function GET(request: Request): Promise<Response> {
  const result = await finishGoogleSignIn(new URL(request.url).searchParams);
  const { next } = result;
  const location = result.ok
    ? next
    : `/sign-in?${new URLSearchParams({ problem: result.problem, next })}`;
  return new Response(null, { status: 303, headers: { location } });
}
