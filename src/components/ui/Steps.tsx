"use client";

import { m, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useSpring } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { ProcessStep } from "@/content/site";
import { MOTION_INTENSITY, spring } from "@/lib/motion";
import { StaggerGroup, StaggerItem } from "@/components/motion/Stagger";

/**
 * Numbered process steps: horizontal on desktop, vertical cards on mobile.
 * The connector line draws itself left to right as the section scrolls in, and each number
 * pops as the line reaches it. It plays once: scrolling back up never un-draws it.
 */
export function Steps({ steps, tone = "light" }: { steps: ProcessStep[]; tone?: "light" | "dark" }) {
  const dark = tone === "dark";
  const cols = steps.length === 3 ? "md:grid-cols-3" : "md:grid-cols-2 lg:grid-cols-4";
  const inset = steps.length === 3 ? "inset-x-[16.6%]" : "lg:inset-x-[12.5%]";
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion() || MOTION_INTENSITY === 0;

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 80%", "end 75%"] });
  // High-water mark of the scroll progress: only ever grows, so the animation runs once.
  const reached = useMotionValue(0);
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    if (v > reached.get()) reached.set(Math.min(1, v));
  });
  const line = useSpring(reached, spring.progress);

  // Numbers stay fully visible until we know the section starts below the fold (no flash, no-JS safe).
  const [armed, setArmed] = useState(false);
  const [hit, setHit] = useState(0);
  useEffect(() => {
    if (!reduce && ref.current && ref.current.getBoundingClientRect().top > window.innerHeight * 0.8) setArmed(true);
  }, [reduce]);
  useMotionValueEvent(line, "change", (v) => {
    const n = steps.length;
    const count = steps.filter((_, i) => v >= (n === 1 ? 0 : i / (n - 1)) - 0.02).length;
    if (count > hit) setHit(count);
  });

  return (
    <div ref={ref} className="relative">
      {/* Connector line behind the step numbers (desktop) */}
      <div aria-hidden="true" className={`absolute top-10 hidden ${inset} ${steps.length === 3 ? "md:block" : "lg:block"}`}>
        <div className="h-px w-full bg-line/60">
          <m.span
            style={reduce ? undefined : { scaleX: line }}
            className="block h-px w-full origin-left bg-linear-to-r from-brand-300 via-brand-500 to-brand-300"
          />
        </div>
      </div>

      <StaggerGroup as="ol" className={`relative grid gap-6 ${cols} md:gap-8`}>
        {steps.map((s, i) => (
          <StaggerItem
            as="li"
            key={s.title}
            className={`group relative flex flex-col items-center rounded-3xl border px-7 pt-0 pb-9 text-center transition-all duration-500 ease-out-expo hover:-translate-y-1.5 ${
              dark
                ? "border-white/10 bg-white/5 hover:border-white/25"
                : "border-line bg-white shadow-soft hover:border-brand-200 hover:shadow-lift md:border-transparent md:bg-transparent md:shadow-none md:hover:border-line md:hover:bg-white md:hover:shadow-lift"
            }`}
          >
            <m.span
              aria-hidden="true"
              initial={false}
              animate={!armed || i < hit ? { scale: 1, opacity: 1 } : { scale: 0.5, opacity: 0.25 }}
              transition={{ type: "spring", stiffness: 380, damping: 16 }}
              className={`flex size-20 items-center justify-center rounded-full font-heading text-3xl shadow-lift ring-8 max-md:mt-8 ${
                dark ? "bg-white text-navy ring-navy" : "bg-brand text-white ring-paper"
              }`}
            >
              {String(i + 1).padStart(2, "0")}
            </m.span>
            <h3 className={`mt-6 text-2xl ${dark ? "!text-white" : ""}`}>
              <span className="sr-only">Step {i + 1}: </span>
              {s.title}
            </h3>
            <p className={`mt-3 max-w-xs ${dark ? "text-on-navy" : "text-body"}`}>{s.text}</p>
          </StaggerItem>
        ))}
      </StaggerGroup>
    </div>
  );
}
