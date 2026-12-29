"use client";

import { usePathname } from "next/navigation";

/** Shown when something was refused because the sign-in has ended. */
export function SignInLink() {
  const next = usePathname() ?? "/";
  return (
    // A full page load, so that nothing of the earlier person stays in memory.
    <a href={`/sign-in?${new URLSearchParams({ next })}`} className="underline">
      Sign in again
    </a>
  );
}
