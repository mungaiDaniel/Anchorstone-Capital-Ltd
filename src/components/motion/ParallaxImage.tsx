"use client";

import Image, { type ImageProps } from "next/image";
import { m, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { MOTION_INTENSITY, viewport } from "@/lib/motion";

type ParallaxImageProps = Omit<ImageProps, "fill" | "width" | "height"> & {
  /** Classes for the frame (set its size / aspect ratio / radius here). */
  className?: string;
  imageClassName?: string;
};

/**
 * An image that drifts ±6% inside its frame while the page scrolls. The image is rendered 12% larger
 * than the frame so its edges never show. Static (no movement) with reduced motion or MOTION_INTENSITY 0.
 */
export function ParallaxImage({ className = "", imageClassName = "", alt, ...image }: ParallaxImageProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion() || MOTION_INTENSITY === 0;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const p = viewport.parallaxPct * MOTION_INTENSITY;
  const y = useTransform(scrollYProgress, [0, 1], [`-${p}%`, `${p}%`]);

  return (
    <div ref={ref} className={`${/\b(absolute|fixed|sticky)\b/.test(className) ? "" : "relative"} overflow-hidden ${className}`}>
      <m.div style={reduce ? undefined : { y }} className={`absolute ${reduce ? "inset-0" : "-inset-[6%]"}`}>
        <Image {...image} alt={alt} fill className={`object-cover ${imageClassName}`} />
      </m.div>
    </div>
  );
}
