import type { ReactNode } from "react";
import { Reveal } from "@/components/motion/Reveal";
import { SplitHeading } from "@/components/motion/SplitHeading";
import { Eyebrow } from "./Eyebrow";

type SectionHeadingProps = {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  align?: "left" | "center";
  tone?: "light" | "dark";
  id?: string;
  className?: string;
};

/** Eyebrow and intro fade up (<Reveal>); the title reveals word by word (<SplitHeading>). Each plays once. */
export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  tone = "light",
  id,
  className = "",
}: SectionHeadingProps) {
  const centered = align === "center";
  const titleCls = `mt-4 text-3xl leading-tight sm:text-4xl lg:text-[2.75rem] ${tone === "dark" ? "!text-white" : ""}`;
  return (
    <div className={`max-w-3xl ${centered ? "mx-auto text-center" : ""} ${className}`}>
      {eyebrow && (
        <Reveal>
          <Eyebrow tone={tone} className={centered ? "justify-center" : ""}>
            {eyebrow}
          </Eyebrow>
        </Reveal>
      )}
      {typeof title === "string" ? (
        <SplitHeading text={title} id={id} delay={eyebrow ? 0.1 : 0} className={titleCls} />
      ) : (
        <Reveal>
          <h2 id={id} className={titleCls}>
            {title}
          </h2>
        </Reveal>
      )}
      {description && (
        <Reveal delay={0.25}>
          <p className={`mt-5 text-lg leading-relaxed ${tone === "dark" ? "text-soft" : "text-body"}`}>{description}</p>
        </Reveal>
      )}
    </div>
  );
}
