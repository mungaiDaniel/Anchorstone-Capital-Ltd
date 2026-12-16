"use client";

import { ArrowUp } from "lucide-react";
import { useEffect, useState } from "react";
import { scrollToTarget } from "@/lib/lenis";

/** Appears after 1.5 screens of scrolling; scrolls to the top through Lenis (native smooth when Lenis is off). */
export function BackToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > window.innerHeight * 1.5);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <button
      type="button"
      aria-label="Back to top"
      tabIndex={show ? 0 : -1}
      onClick={() => scrollToTarget(0)}
      className={`fixed bottom-4 left-4 z-40 inline-flex size-11 items-center justify-center rounded-full bg-navy text-white shadow-lift transition-opacity duration-(--motion-base) hover:bg-brand sm:bottom-6 sm:left-6 ${
        show ? "opacity-100" : "pointer-events-none opacity-0"
      }`}
    >
      <ArrowUp aria-hidden="true" className="size-5" />
    </button>
  );
}
