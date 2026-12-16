"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const PARAM = "member";

/**
 * Which team profile is open, kept in the URL (?member=slug) so a profile can be shared.
 * Opening pushes a history entry (Back closes the drawer); a profile opened from a shared link
 * is closed by rewriting the URL instead, so Back never leaves the site.
 */
export function useMemberDrawer(slugs: string[]) {
  const [slug, setSlug] = useState<string | null>(null);
  const pushed = useRef(false);
  const trigger = useRef<HTMLElement | null>(null);
  const known = slugs.join("|");

  useEffect(() => {
    const read = () => {
      const s = new URLSearchParams(window.location.search).get(PARAM);
      setSlug(s && known.split("|").includes(s) ? s : null);
    };
    read();
    window.addEventListener("popstate", read);
    return () => window.removeEventListener("popstate", read);
  }, [known]);

  const open = useCallback((next: string, from?: HTMLElement | null) => {
    trigger.current = from ?? (document.activeElement as HTMLElement | null);
    const url = new URL(window.location.href);
    url.searchParams.set(PARAM, next);
    window.history.pushState(null, "", url);
    pushed.current = true;
    setSlug(next);
  }, []);

  const close = useCallback(() => {
    if (pushed.current) {
      pushed.current = false;
      window.history.back(); // popstate handler clears the slug
    } else {
      const url = new URL(window.location.href);
      url.searchParams.delete(PARAM);
      window.history.replaceState(null, "", url);
      setSlug(null);
    }
    requestAnimationFrame(() => trigger.current?.focus());
  }, []);

  return { slug, open, close };
}
