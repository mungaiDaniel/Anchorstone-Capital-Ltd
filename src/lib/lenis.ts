import type Lenis from "lenis";

/**
 * Tiny shared handle on the one Lenis instance (created in <SmoothScroll />).
 * Lets the modal, the mobile menu and the back-to-top button talk to it without context.
 * Everything here is a safe no-op when Lenis is not running (reduced motion, touch-only, SSR).
 */
let instance: Lenis | null = null;
let locks = 0;

export function setLenis(next: Lenis | null) {
  instance = next;
  if (next && locks > 0) next.stop();
}

/** Stop smooth scrolling (e.g. while the loan modal or mobile menu is open). Returns the matching release. */
export function lockScroll(): () => void {
  locks += 1;
  instance?.stop();
  let released = false;
  return () => {
    if (released) return;
    released = true;
    locks = Math.max(0, locks - 1);
    if (locks === 0) instance?.start();
  };
}

/** Scroll to a target through Lenis, or natively when Lenis is off. */
export function scrollToTarget(target: number | string | HTMLElement, opts?: { offset?: number; immediate?: boolean }) {
  if (instance) {
    instance.scrollTo(target, opts);
    return;
  }
  if (typeof target === "number") window.scrollTo({ top: target, behavior: opts?.immediate ? "auto" : "smooth" });
  else {
    const el = typeof target === "string" ? document.querySelector<HTMLElement>(target) : target;
    el?.scrollIntoView({ behavior: opts?.immediate ? "auto" : "smooth" });
  }
}
