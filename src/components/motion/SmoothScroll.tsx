"use client";

import Lenis from "lenis";
import { useEffect } from "react";
import { setLenis } from "@/lib/lenis";
import { MOTION_INTENSITY } from "@/lib/motion";

/** easeOutExpo */
const easing = (t: number) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));

/**
 * Lenis smooth scrolling, started once for the whole site. Mouse wheels are smoothed; touch keeps
 * native scrolling (syncTouch off). In-page anchors (#products …) scroll through Lenis too.
 * Not started at all when the user prefers reduced motion or MOTION_INTENSITY is 0.
 * Renders nothing (it never wraps the page tree, so nothing remounts).
 */
export function SmoothScroll() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (MOTION_INTENSITY === 0 || reduce.matches) return;
    const lenis = new Lenis({ duration: 1.1, easing, smoothWheel: true, syncTouch: false, anchors: true, autoRaf: true });
    setLenis(lenis);
    // If the user switches reduced motion on mid-session, hand scrolling back to the browser.
    const onChange = () => {
      if (reduce.matches) {
        lenis.destroy();
        setLenis(null);
      }
    };
    reduce.addEventListener("change", onChange);
    return () => {
      reduce.removeEventListener("change", onChange);
      lenis.destroy();
      setLenis(null);
    };
  }, []);
  return null;
}
