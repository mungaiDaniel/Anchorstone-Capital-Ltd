"use client";

import { m, useScroll, useSpring } from "motion/react";
import { usePathname } from "next/navigation";
import { spring } from "@/lib/motion";

/** Long pages that get a reading-progress bar: product pages, About Us and Careers. */
const LONG_PAGES = /^\/(products\/[^/]+|about-us(\/.*)?|careers)\/?$/;

/** 2px brand-blue bar at the very top showing how far down a long page you are. */
export function ScrollProgress() {
  const pathname = usePathname();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, spring.progress);
  if (!LONG_PAGES.test(pathname)) return null;
  return <m.div aria-hidden="true" className="fixed inset-x-0 top-0 z-[70] h-0.5 origin-left bg-[#1c24a0]" style={{ scaleX }} />;
}
