"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

// Decorative / enhancement layers. None of them is needed to read or use the page, so they load
// after the page is interactive (idle) instead of competing with hydration.
const ScrollProgress = dynamic(() => import("./ScrollProgress").then((m) => m.ScrollProgress), { ssr: false });
const CustomCursor = dynamic(() => import("./CustomCursor").then((m) => m.CustomCursor), { ssr: false });
const BackToTop = dynamic(() => import("./BackToTop").then((m) => m.BackToTop), { ssr: false });
const SmoothScroll = dynamic(() => import("./SmoothScroll").then((m) => m.SmoothScroll), { ssr: false });

export function DeferredEffects() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const go = () => setReady(true);
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(go, { timeout: 2500 });
      return () => window.cancelIdleCallback(id);
    }
    const t = setTimeout(go, 1200);
    return () => clearTimeout(t);
  }, []);
  if (!ready) return null;
  return (
    <>
      <SmoothScroll />
      <ScrollProgress />
      <CustomCursor />
      <BackToTop />
    </>
  );
}
