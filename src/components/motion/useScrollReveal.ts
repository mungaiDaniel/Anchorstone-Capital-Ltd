"use client";

import { useEffect, type RefObject } from "react";
import { MOTION_INTENSITY, viewport } from "@/lib/motion";

/** One IntersectionObserver shared by every reveal on the page. */
let observer: IntersectionObserver | null = null;
const callbacks = new WeakMap<Element, () => void>();

function getObserver() {
  observer ??= new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        // Very tall elements (e.g. a one-column card grid on a phone) can never reach 20% visible;
        // treat "a fifth of the viewport is filled by it" as in view too.
        const fillsViewport = entry.rootBounds ? entry.intersectionRect.height >= entry.rootBounds.height * viewport.threshold : false;
        if (entry.intersectionRatio < viewport.threshold && !fillsViewport) continue;
        callbacks.get(entry.target)?.();
        callbacks.delete(entry.target);
        observer?.unobserve(entry.target);
      }
    },
    { rootMargin: viewport.rootMargin, threshold: [0, 0.02, 0.05, 0.1, viewport.threshold] },
  );
  return observer;
}

/**
 * Progressive scroll reveal. The server HTML is always visible; after hydration this
 * hides only elements that are still below the fold (`.reveal-pending`) and shows them
 * once (`.reveal-in`) when they scroll in. Content already on screen is left alone,
 * so nothing ever flashes and nothing depends on JS for visibility.
 *
 * `onPending` lets groups prepare children (e.g. stagger delays) before hiding.
 */
type Job = { el: HTMLElement; onPending?: (el: HTMLElement) => void; cancelled: boolean };
let queue: Job[] = [];

/**
 * All reveals mount in the same commit. Measuring each one right after the previous one changed classes
 * would force a layout per element, so they're batched: every measurement first, then every class change.
 */
function flush() {
  const jobs = queue;
  queue = [];
  const live = jobs.filter((j) => !j.cancelled);
  const limit = window.innerHeight * 0.88;
  const below = live.filter((j) => j.el.getBoundingClientRect().top >= limit); // reads only
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const io = getObserver();
  for (const { el, onPending } of below) {
    // writes only
    if (reduced) el.dataset.revealMode = "fade";
    onPending?.(el);
    el.classList.add("reveal-pending");
    callbacks.set(el, () => {
      el.classList.add("reveal-in");
      el.classList.remove("reveal-pending");
    });
    io.observe(el);
  }
}

export function useScrollReveal(ref: RefObject<HTMLElement | null>, onPending?: (el: HTMLElement) => void) {
  useEffect(() => {
    const el = ref.current;
    if (!el || MOTION_INTENSITY === 0) return;
    const job: Job = { el, onPending, cancelled: false };
    if (queue.length === 0) queueMicrotask(flush);
    queue.push(job);
    return () => {
      job.cancelled = true;
      observer?.unobserve(el);
      callbacks.delete(el);
      el.classList.remove("reveal-pending");
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once per mount
  }, []);
}
