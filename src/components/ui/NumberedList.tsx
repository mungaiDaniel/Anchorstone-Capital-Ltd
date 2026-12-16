"use client";

import { animate, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";
import { duration, ease, MOTION_INTENSITY, stagger } from "@/lib/motion";
import { StaggerGroup, StaggerItem } from "@/components/motion/Stagger";

const pad = (n: number) => String(Math.round(n)).padStart(2, "0");

/** The 01, 02… number: server-rendered final, counts up from 00 once when its row appears. */
function CountingNumber({ n, delay }: { n: number; delay: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const reduce = useReducedMotion() || MOTION_INTENSITY === 0;
  useEffect(() => {
    const el = ref.current;
    if (!el || !inView || reduce) return;
    const controls = animate(0, n, { duration: duration.base, delay, ease: ease.out, onUpdate: (v) => (el.textContent = pad(v)) });
    return () => controls.stop();
  }, [inView, reduce, n, delay]);
  return (
    <span ref={ref} aria-hidden="true" className="w-9 shrink-0 font-heading text-3xl text-brand/50 tabular-nums">
      {pad(n)}
    </span>
  );
}

/** Numbered items: 01, 02, 03… Rows reveal in sequence and each number counts up. Plays once. */
export function NumberedList({ items }: { items: string[] }) {
  return (
    <StaggerGroup as="ol" className="divide-y divide-line border-y border-line">
      {items.map((item, i) => (
        <StaggerItem as="li" key={item} className="flex items-baseline gap-5 py-4 sm:gap-8 sm:py-5">
          <CountingNumber n={i + 1} delay={i * stagger.items} />
          <span className="text-lg text-ink">{item}</span>
        </StaggerItem>
      ))}
    </StaggerGroup>
  );
}
