import {
  isFromAnotherSite,
  signInAsStandInUser,
} from "@/application/sign-in/requests";
import { pageToOpen } from "@/domain/sign-in/rules";

/** For development and automated tests only. Always 404 in production. */
export async function POST(request: Request): Promise<Response> {
  if (process.env.NODE_ENV === "production") {
    return new Response(null, { status: 404 });
  }
  if (isFromAnotherSite(request)) {
    return new Response(null, { status: 403 });
  }
  const form = await request.formData();
  if (!(await signInAsStandInUser(form.get("userId")))) {
    return new Response(null, { status: 404 });
  }
  return new Response(null, {
    status: 303,
    headers: { location: pageToOpen(form.get("next")) },
  });
}
