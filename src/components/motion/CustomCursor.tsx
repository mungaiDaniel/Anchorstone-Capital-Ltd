"use client";

import { m, useMotionValue, useSpring } from "motion/react";
import { useEffect, useState } from "react";
import { features } from "@/content/site";
import { spring } from "@/lib/motion";
import { usePointerEffects } from "./usePointerEffects";

/** Elements that turn the dot into a "View" ring (team cards, product cards): mark them with data-cursor="view". */
const VIEW = "[data-cursor='view']";
/** The cursor hides over anything you type into. */
const FIELDS = "input, textarea, select, [contenteditable='true'], [contenteditable='']";

/**
 * Desktop-only cursor accent (switch off with `features.customCursor` in content/site.ts).
 * A 10px blue dot follows the pointer on a spring; over a card it grows into a 56px ring that says "View".
 * Hidden for touch, reduced motion and form fields. The native cursor stays visible.
 */
export function CustomCursor() {
  const enabled = usePointerEffects() && features.customCursor;
  const x = useSpring(useMotionValue(-100), spring.snappy);
  const y = useSpring(useMotionValue(-100), spring.snappy);
  const [mode, setMode] = useState<"hidden" | "dot" | "view">("hidden");

  useEffect(() => {
    if (!enabled) return;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x.set(e.clientX);
      y.set(e.clientY);
      const target = e.target as Element | null;
      if (target?.closest?.(FIELDS)) setMode("hidden");
      else setMode(target?.closest?.(VIEW) ? "view" : "dot");
    };
    const leave = () => setMode("hidden");
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, [enabled, x, y]);

  if (!enabled) return null;
  const view = mode === "view";
  return (
    <m.div aria-hidden="true" className="pointer-events-none fixed top-0 left-0 z-[80]" style={{ x, y }}>
      <m.div
        // Always 56px; the dot is this circle scaled to 10px, so only transform + opacity animate.
        className="-ml-7 -mt-7 flex size-14 items-center justify-center rounded-full border border-white/80 text-xs font-semibold tracking-wide text-white"
        initial={false}
        animate={{
          scale: view ? 1 : 10 / 56,
          opacity: mode === "hidden" ? 0 : 1,
          backgroundColor: view ? "rgba(11, 16, 80, 0.88)" : "#2f5bff",
        }}
        transition={{ type: "spring", ...spring.snappy }}
      >
        <m.span initial={false} animate={{ opacity: view ? 1 : 0 }} transition={{ duration: 0.15 }}>
          View
        </m.span>
      </m.div>
    </m.div>
  );
}
