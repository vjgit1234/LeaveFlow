import { Suspense } from "react";
import { getCurrentPerson } from "@/application/sign-in/current-person";
import { HeaderLink } from "./header-link";
import { NewRequestLink } from "./new-request-link";
import { SessionGuard } from "./session-guard";

async function HeaderContent() {
  const person = await getCurrentPerson();
  if (!person) {
    return null;
  }
  return (
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-300 px-4 py-3 dark:border-zinc-700">
      <SessionGuard personId={person.id} />
      <nav aria-label="Main">
        <ul className="flex flex-wrap gap-x-4 gap-y-2">
          <li>
            <HeaderLink href="/">LeaveFlow</HeaderLink>
          </li>
          <li>
            <HeaderLink href="/requests">My requests</HeaderLink>
          </li>
          <li>
            <NewRequestLink />
          </li>
          {person.role === "MANAGER" && (
            <li>
              <HeaderLink href="/team-requests">
                Employees&apos; requests
              </HeaderLink>
            </li>
          )}
        </ul>
      </nav>
      <form
        method="post"
        // Loads a new page, so that nothing stays in the browser's memory.
        action="/sign-out"
        className="flex flex-wrap items-center gap-3"
      >
        <p>
          Signed in as <strong>{person.name}</strong>
        </p>
        <button className="rounded border border-zinc-400 px-3 py-1">
          Sign out
        </button>
      </form>
    </header>
  );
}

/** Shown to a signed-in person only (FR-014). */
export function SiteHeader() {
  return (
    <Suspense fallback={null}>
      <HeaderContent />
    </Suspense>
  );
}
