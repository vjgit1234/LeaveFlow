"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

const CHANNEL = "leaveflow-sign-in";

/** What windows tell each other: who is signed in in this browser now. */
interface Announcement {
  personId: string | null;
}

/** True once this window has shown something to a signed-in person. */
let hasShownPerson = false;

function openChannel(): BroadcastChannel | null {
  return "BroadcastChannel" in window ? new BroadcastChannel(CHANNEL) : null;
}

/**
 * On every page of a signed-in person. Loads the page again, so that the
 * server checks the sign-in, when nobody or someone else is signed in now in
 * this browser, and when the browser brings back a page that was left (R6).
 *
 * Following a link loads the page, but not the header around it. So this also
 * asks for the header again, because the role or name on the list may have
 * changed (FR-009). What people have entered in the page stays.
 */
export function SessionGuard({ personId }: { personId: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const headerPathname = useRef(pathname);
  useEffect(() => {
    if (headerPathname.current !== pathname) {
      headerPathname.current = pathname;
      router.refresh();
    }
  }, [pathname, router]);

  useEffect(() => {
    hasShownPerson = true;
    const reload = () => window.location.reload();
    const reloadIfRestored = (event: PageTransitionEvent) => {
      if (event.persisted) {
        reload();
      }
    };
    const channel = openChannel();
    channel?.addEventListener(
      "message",
      ({ data }: MessageEvent<Announcement>) => {
        if (data.personId !== personId) {
          reload();
        }
      },
    );
    // This person may have replaced someone whom other windows still show.
    channel?.postMessage({ personId } satisfies Announcement);
    window.addEventListener("pageshow", reloadIfRestored);
    return () => {
      channel?.close();
      window.removeEventListener("pageshow", reloadIfRestored);
    };
  }, [personId]);
  return null;
}

/**
 * On the sign-in page, which only opens when nobody is signed in. Tells the
 * other windows, and forgets what this window still has in memory.
 */
export function NobodySignedIn() {
  useEffect(() => {
    if (hasShownPerson) {
      // Reached without loading a new page, for example through a link after
      // the sign-in had ended.
      window.location.reload();
      return;
    }
    const channel = openChannel();
    channel?.postMessage({ personId: null } satisfies Announcement);
    channel?.close();
  }, []);
  return null;
}
