"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";

/**
 * A link in the header. If it leads to the page that is open already, Next.js
 * would load only the page again, so this asks for the header as well. After
 * a change of page, SessionGuard does that (FR-009).
 */
export function HeaderLink({
  href,
  onUse,
  children,
}: {
  href: string;
  onUse?: () => void;
  children: ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  return (
    <Link
      href={href}
      onNavigate={(event) => {
        onUse?.();
        if (href === pathname) {
          event.preventDefault();
          router.refresh();
        }
      }}
    >
      {children}
    </Link>
  );
}
