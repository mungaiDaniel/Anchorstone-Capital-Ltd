"use client";

import { m } from "motion/react";
import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import { duration, ease } from "@/lib/motion";

export interface AccordionItem {
  q: string;
  a: string;
}

/** Accessible accordion (button + region). One panel open at a time; the panel's height animates to/from auto. */
export function Accordion({ items }: { items: AccordionItem[] }) {
  const uid = useId();
  const [open, setOpen] = useState<number | null>(null);
  const t = { duration: duration.base, ease: ease.out };
  return (
    <div className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
      {items.map((item, i) => {
        const isOpen = open === i;
        return (
          <div key={item.q}>
            <h3>
              <button
                type="button"
                id={`${uid}-btn-${i}`}
                aria-expanded={isOpen}
                aria-controls={`${uid}-panel-${i}`}
                onClick={() => setOpen(isOpen ? null : i)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-semibold text-ink hover:bg-tint/60 sm:px-6 sm:py-5"
              >
                {item.q}
                <m.span aria-hidden="true" initial={false} animate={{ rotate: isOpen ? 180 : 0 }} transition={t} className="shrink-0 text-brand">
                  <ChevronDown className="size-5" />
                </m.span>
              </button>
            </h3>
            {/* Kept in the DOM (so the text is in the page source); collapsed = height 0 + display none */}
            <m.div
              id={`${uid}-panel-${i}`}
              role="region"
              aria-labelledby={`${uid}-btn-${i}`}
              initial={false}
              animate={
                isOpen
                  ? { height: "auto", opacity: 1, display: "block" }
                  : { height: 0, opacity: 0, transitionEnd: { display: "none" } }
              }
              transition={t}
              className="overflow-hidden"
            >
              <div className="px-5 pb-5 text-body sm:px-6">{item.a}</div>
            </m.div>
          </div>
        );
      })}
    </div>
  );
}
