"use client";

import { useEffect } from "react";
import { HeaderLink } from "./header-link";

const NEW_REQUEST_EVENT = "leaveflow:new-request";

/**
 * Next.js keeps a page as it is when a link leads to the same address. This
 * link therefore also announces the click, so that a confirmation shown at
 * that address can make way for an empty form.
 */
export function NewRequestLink() {
  return (
    <HeaderLink
      href="/requests/new"
      onUse={() => window.dispatchEvent(new Event(NEW_REQUEST_EVENT))}
    >
      New request
    </HeaderLink>
  );
}

/** Calls back when the link is used while the calling component is visible. */
export function useNewRequestLink(onUse: () => void) {
  useEffect(() => {
    window.addEventListener(NEW_REQUEST_EVENT, onUse);
    return () => window.removeEventListener(NEW_REQUEST_EVENT, onUse);
  }, [onUse]);
}
