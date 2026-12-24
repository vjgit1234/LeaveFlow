import Link from "next/link";
import { Suspense } from "react";
import { getCurrentStandInUser } from "@/application/stand-in-users";
import { NewRequestLink } from "./new-request-link";
import { StandInUserMenu } from "./stand-in-user-menu";

async function HeaderContent() {
  const user = await getCurrentStandInUser();
  return (
    <>
      <nav aria-label="Main">
        <ul className="flex flex-wrap gap-x-4 gap-y-2">
          <li>
            <Link href="/">LeaveFlow</Link>
          </li>
          <li>
            <Link href="/requests">My requests</Link>
          </li>
          <li>
            <NewRequestLink />
          </li>
          {user?.role === "MANAGER" && (
            <li>
              <Link href="/team-requests">Employees&apos; requests</Link>
            </li>
          )}
        </ul>
      </nav>
      <StandInUserMenu currentUserId={user?.id ?? null} />
    </>
  );
}

export function SiteHeader() {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-300 px-4 py-3 dark:border-zinc-700">
      <Suspense fallback={<p>Loading…</p>}>
        <HeaderContent />
      </Suspense>
    </header>
  );
}
