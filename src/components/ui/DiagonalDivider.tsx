"use client";

import { m, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { distance, MOBILE_FACTOR } from "@/lib/motion";
import { useMediaQuery } from "@/lib/useMediaQuery";

/**
 * Angled "shard" edge between a navy section and the light one below it
 * (echoes the A of the monogram). Place as the last child of a `relative overflow-hidden` section.
 * It drifts a little slower than the content around it as the page scrolls.
 */
export function DiagonalDivider({
  fill = "var(--color-paper)",
  className = "",
}: {
  /** Colour of the section that follows. */
  fill?: string;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const factor = useMediaQuery("(max-width: 767px)") ? MOBILE_FACTOR : 1;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, distance.shard * factor]);
  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-x-0 bottom-[-1px] h-10 w-full sm:h-16 lg:h-20 ${className}`}
    >
      <m.svg
        focusable="false"
        style={reduce ? undefined : { y }}
        className="h-full w-full"
        viewBox="0 0 1440 100"
        preserveAspectRatio="none"
      >
        <polygon points="0,100 1440,0 1440,100" fill={fill} />
      </m.svg>
    </div>
  );
}
