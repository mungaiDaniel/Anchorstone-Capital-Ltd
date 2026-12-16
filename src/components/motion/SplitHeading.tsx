"use client";

import { Fragment, useRef, type CSSProperties } from "react";
import { stagger } from "@/lib/motion";
import { useScrollReveal } from "./useScrollReveal";

type SplitHeadingProps = {
  /** A string, or an array of lines (each line is its own block). */
  text: string | string[];
  as?: "h1" | "h2" | "h3" | "p" | "span";
  /** Seconds before the first word. */
  delay?: number;
  /** Seconds between words (default: motion token). */
  step?: number;
  /** "scroll" (default): once when scrolled into view. "load": on page load, pure CSS (hero). */
  trigger?: "scroll" | "load";
  /** Extra classes for the words of the last line (e.g. an accent colour / italic). */
  lastLineClassName?: string;
  /** Extra classes for every word. */
  wordClassName?: string;
  id?: string;
  className?: string;
};

/**
 * Reveals a heading word by word: each word slides up out of its own mask, once.
 * The visible words are aria-hidden; screen readers get the whole heading as one string (aria-label).
 * The server HTML already contains the real text, so nothing depends on JS for visibility.
 */
export function SplitHeading({
  text,
  as: Tag = "h2",
  delay = 0,
  step = stagger.words,
  trigger = "scroll",
  lastLineClassName = "",
  wordClassName = "",
  id,
  className = "",
}: SplitHeadingProps) {
  const ref = useRef<HTMLElement>(null);
  useScrollReveal(trigger === "scroll" ? ref : { current: null });
  const lines = Array.isArray(text) ? text : [text];
  let n = 0;
  return (
    <Tag
      ref={ref as never}
      id={id}
      aria-label={lines.join(" ")}
      className={`${trigger === "load" ? "sh-load" : ""} ${className}`}
      style={{ "--reveal-delay": `${delay}s`, "--sh-step": `${step}s` } as CSSProperties}
    >
      <span aria-hidden="true">
        {lines.map((line, li) => (
          <span key={li} className={lines.length > 1 ? "block" : undefined}>
            {line.split(" ").map((word, wi) => (
              <Fragment key={wi}>
                {wi > 0 && " "}
                <span className="sh-mask">
                  <span
                    className={`sh-word ${wordClassName} ${li === lines.length - 1 && lines.length > 1 ? lastLineClassName : ""}`}
                    style={{ "--i": n++ } as CSSProperties}
                  >
                    {word}
                  </span>
                </span>
              </Fragment>
            ))}
          </span>
        ))}
      </span>
    </Tag>
  );
}
