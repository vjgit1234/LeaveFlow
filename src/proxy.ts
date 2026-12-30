import { NextResponse, type NextRequest } from "next/server";
import {
  findPersonByToken,
  SESSION_COOKIE,
} from "@/application/sign-in/session";
import { getPrisma } from "@/data/prisma";

/**
 * Sends everyone without a valid sign-in to the sign-in page before any part
 * of a page is shown (FR-014). This is not the only check: every use case
 * refuses by itself if there is no person (specs/005-sign-in, R4). Actions
 * are left to those use cases, so that people see why one was refused.
 */
export async function proxy(request: NextRequest): Promise<NextResponse> {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return NextResponse.next();
  }
  const person = await findPersonByToken({
    db: getPrisma(),
    token: request.cookies.get(SESSION_COOKIE)?.value,
    now: new Date(),
  });
  if (person) {
    return NextResponse.next();
  }
  const { pathname, searchParams } = request.nextUrl;
  // Added by Next.js when it loads a page in the background.
  searchParams.delete("_rsc");
  const query = searchParams.size > 0 ? `?${searchParams}` : "";
  const signIn = request.nextUrl.clone();
  signIn.pathname = "/sign-in";
  signIn.search = `?${new URLSearchParams({ next: pathname + query })}`;
  return NextResponse.redirect(signIn);
}

export const config = {
  // Everything except the sign-in pages and the files of the application, so
  // that a new page is protected without changing this.
  matcher: ["/((?!sign-in$|sign-in/|_next/|__nextjs|favicon\\.ico$).*)"],
};
