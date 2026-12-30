import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { NobodySignedIn } from "@/app/_components/session-guard";
import { getCurrentPerson } from "@/application/sign-in/current-person";
import type { SignInProblem } from "@/application/sign-in/finish-sign-in";
import { listStandInUsers } from "@/application/sign-in/stand-in-sign-in";
import { pageToOpen } from "@/domain/sign-in/rules";

export const metadata: Metadata = { title: "Sign in – LeaveFlow" };

const MESSAGES: Record<SignInProblem, string> = {
  "no-access":
    "This Google account has no access to LeaveFlow. Try another account, or ask your administrator.",
  cancelled: "You were not signed in. You can try again.",
  failed: "Signing in did not work. Please try again.",
  unavailable:
    "Signing in with Google is not available at the moment. Please try again later.",
};

function messageFor(problem: unknown): string | undefined {
  return typeof problem === "string" && Object.hasOwn(MESSAGES, problem)
    ? MESSAGES[problem as SignInProblem]
    : undefined;
}

/** Only in development and tests: the list is empty in production. */
async function StandInUsers({ next }: { next: string }) {
  const users = await listStandInUsers();
  if (users.length === 0) {
    return null;
  }
  return (
    <form
      method="post"
      action="/sign-in/stand-in"
      aria-label="Stand-in users"
      className="flex flex-col gap-2 border-t border-zinc-300 pt-6 dark:border-zinc-700"
    >
      <p>For development and tests only:</p>
      <input type="hidden" name="next" value={next} />
      {users.map((user) => (
        <button
          key={user.id}
          name="userId"
          value={user.id}
          className="rounded border border-zinc-400 px-3 py-1"
        >
          {user.name} ({user.role === "MANAGER" ? "manager" : "employee"})
        </button>
      ))}
    </form>
  );
}

async function SignIn({
  searchParams,
}: Pick<PageProps<"/sign-in">, "searchParams">) {
  const { next: wanted, problem, "signed-out": signedOut } = await searchParams;
  if (await getCurrentPerson()) {
    redirect("/");
  }
  const next = pageToOpen(wanted);
  const message = messageFor(problem);
  return (
    <>
      <NobodySignedIn />
      {signedOut === "yes" && (
        <p role="status">
          You are signed out of LeaveFlow, but not of Google. On a shared
          computer, sign out of your Google account as well.
        </p>
      )}
      {message && (
        <p
          role="alert"
          className="rounded border border-red-700 p-4 dark:border-red-400"
        >
          {message}
        </p>
      )}
      <form method="post" action="/sign-in/google">
        <input type="hidden" name="next" value={next} />
        <button className="w-full rounded bg-foreground px-5 py-2 text-background">
          Sign in with Google
        </button>
      </form>
      <StandInUsers next={next} />
    </>
  );
}

export default function SignInPage({ searchParams }: PageProps<"/sign-in">) {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-col gap-6 p-4 sm:p-8">
      <h1 className="text-2xl font-semibold">Sign in to LeaveFlow</h1>
      <Suspense fallback={<p>Loading…</p>}>
        <SignIn searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
