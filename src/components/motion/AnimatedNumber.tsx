"use client";

import { useMotionValueEvent, useReducedMotion, useSpring } from "motion/react";
import { useEffect, useRef } from "react";
import { MOTION_INTENSITY, spring } from "@/lib/motion";

type AnimatedNumberProps = {
  value: number;
  format: (n: number) => string;
  className?: string;
};

/**
 * Number that glides to its new value with a critically damped spring whenever `value` changes
 * (so it never overshoots or flickers). The text is written straight to the DOM, not through React state.
 * Hidden from assistive tech while it moves: announce the final value elsewhere (see LoanCalculator).
 */
export function AnimatedNumber({ value, format, className }: AnimatedNumberProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion() || MOTION_INTENSITY === 0;
  const motionValue = useSpring(value, spring.number);

  useMotionValueEvent(motionValue, "change", (v) => {
    if (ref.current) ref.current.textContent = format(v);
  });

  useEffect(() => {
    if (reduce) {
      motionValue.jump(value);
      if (ref.current) ref.current.textContent = format(value);
    } else motionValue.set(value);
  }, [value, reduce, motionValue, format]);

  return (
    <span ref={ref} aria-hidden="true" className={`tabular-nums ${className ?? ""}`}>
      {format(value)}
    </span>
  );
}
