"use client";

import { m, useReducedMotion } from "motion/react";
import { useEffect, type ReactNode } from "react";
import { distance, duration, ease } from "@/lib/motion";

// The first page load renders with no transition (content and LCP visible straight from the server HTML).
// Later client-side navigations get a quick fade-and-rise. No loaders, no wipes.
let hasNavigated = false;

/** Route transition, used by app/template.tsx (which remounts on every navigation). Fade + 12px rise, 0.25s. */
export function PageTransition({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  const animateIn = hasNavigated;

  useEffect(() => {
    hasNavigated = true;
  }, []);

  return (
    <m.div
      initial={animateIn ? { opacity: 0, y: reduce ? 0 : distance.small * 0.75 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: duration.fast, ease: ease.out }}
    >
      {children}
    </m.div>
  );
}
