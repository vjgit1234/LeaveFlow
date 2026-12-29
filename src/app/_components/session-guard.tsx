"use client";

import { useEffect } from "react";

const CHANNEL = "leaveflow-sign-in";

/** True once this window has shown something to a signed-in person. */
let hasShownPerson = false;

function openChannel(): BroadcastChannel | null {
  return "BroadcastChannel" in window ? new BroadcastChannel(CHANNEL) : null;
}

/**
 * On every page of a signed-in person. Loads the page again, so that the
 * server checks the sign-in, when nobody is signed in any more in this
 * browser, and when the browser brings back a page that was left (R6).
 */
export function SessionGuard() {
  useEffect(() => {
    hasShownPerson = true;
    const reload = () => window.location.reload();
    const reloadIfRestored = (event: PageTransitionEvent) => {
      if (event.persisted) {
        reload();
      }
    };
    const channel = openChannel();
    channel?.addEventListener("message", reload);
    window.addEventListener("pageshow", reloadIfRestored);
    return () => {
      channel?.close();
      window.removeEventListener("pageshow", reloadIfRestored);
    };
  }, []);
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
    channel?.postMessage("nobody signed in");
    channel?.close();
  }, []);
  return null;
}
