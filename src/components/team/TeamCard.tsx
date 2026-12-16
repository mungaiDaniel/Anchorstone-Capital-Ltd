"use client";

import Image from "next/image";
import { m, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import type { PointerEvent } from "react";
import type { TeamMember } from "@/content/site";
import { teamBlur } from "@/content/teamBlur";
import { MOTION_INTENSITY } from "@/lib/motion";
import { useMediaQuery } from "@/lib/useMediaQuery";
import { ArrowRight } from "lucide-react";

/** Max tilt toward the cursor, in degrees. */
const MAX_TILT = 4 * MOTION_INTENSITY;
const TILT_SPRING = { stiffness: 150, damping: 20, mass: 0.6 };

type TeamCardProps = {
  member: TeamMember;
  onOpen: (slug: string, trigger: HTMLElement) => void;
  priority?: boolean;
  /** Fill the parent (no own aspect ratio / radius) instead of a 4:5 frame. */
  fill?: boolean;
  sizes?: string;
};

/**
 * Photo card. Hover/focus (pointer devices only) → photo zooms, card lifts, a navy panel slides up with
 * the bio and credentials, a "View profile" button appears, and the card tilts toward the cursor.
 * Touch devices: no hover, the bio sits under the photo; tapping opens the profile.
 * The hover styles live in globals.css (`.team-card`) behind `(hover: hover) and (pointer: fine)`.
 */
export function TeamCard({ member, onOpen, priority, fill, sizes = "(min-width: 1024px) 30vw, (min-width: 768px) 45vw, 100vw" }: TeamCardProps) {
  const reduce = useReducedMotion();
  const fine = useMediaQuery("(hover: hover) and (pointer: fine)");
  const tilt = fine && !reduce && MAX_TILT > 0;

  const rx = useSpring(useMotionValue(0), TILT_SPRING);
  const ry = useSpring(useMotionValue(0), TILT_SPRING);

  const onMove = (e: PointerEvent<HTMLElement>) => {
    if (!tilt || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    ry.set(px * 2 * MAX_TILT);
    rx.set(-py * 2 * MAX_TILT);
  };
  const onLeave = () => {
    rx.set(0);
    ry.set(0);
  };

  const radius = fill ? "" : "rounded-2xl";
  return (
    <button
      type="button"
      data-cursor="view"
      onClick={(e) => onOpen(member.slug, e.currentTarget)}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className={`team-card group relative block w-full text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand ${fill ? "h-full" : ""} ${radius}`}
      style={{ perspective: 1000 }}
    >
      <m.span
        style={tilt ? { rotateX: rx, rotateY: ry } : undefined}
        className={`team-card-body relative block overflow-hidden bg-white ${fill ? "h-full" : "border border-line"} ${radius}`}
      >
        <span className={`relative block overflow-hidden bg-tint ${fill ? "h-full min-h-[26rem]" : "aspect-[4/5]"} ${radius}`}>
          <Image
            src={member.photo.src}
            alt=""
            fill
            priority={priority}
            sizes={sizes}
            placeholder={teamBlur[member.photo.src] ? "blur" : "empty"}
            blurDataURL={teamBlur[member.photo.src]}
            className="team-card-photo object-cover"
            style={{ objectPosition: member.photo.position }}
          />

          {/* Resting state: soft navy gradient with name + role */}
          <span aria-hidden="true" className="absolute inset-x-0 bottom-0 block h-2/5 bg-linear-to-t from-navy/90 via-navy/50 to-transparent" />
          <span className="team-card-id absolute inset-x-0 bottom-0 block p-5 text-white">
            <span className="block font-heading text-2xl leading-tight !text-white">{member.name}</span>
            <span className="mt-1 block text-sm text-brand-100">{member.role}</span>
            <span className="sr-only"> – view profile</span>
          </span>

          {/* Hover / focus panel (pointer devices) */}
          <span aria-hidden="true" className="team-card-panel absolute inset-x-0 bottom-0 bg-navy p-5 text-white sm:p-6">
            <span className="block font-heading text-2xl leading-tight !text-white">{member.name}</span>
            <span className="mt-1 block text-sm text-brand-100">{member.role}</span>
            <span className="team-stagger mt-3 line-clamp-2 block text-sm leading-relaxed text-brand-100" style={{ "--n": 0 } as React.CSSProperties}>
              {member.summary}
            </span>
            {member.tags && (
              <span className="mt-3 flex flex-wrap gap-1.5">
                {member.tags.slice(0, 3).map((t, i) => (
                  <span
                    key={t}
                    className="team-stagger inline-flex rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white ring-1 ring-white/25"
                    style={{ "--n": i + 1 } as React.CSSProperties}
                  >
                    {t}
                  </span>
                ))}
              </span>
            )}
          </span>

          <span
            aria-hidden="true"
            className="team-card-cta absolute top-4 right-4 size-12 items-center justify-center rounded-full bg-white text-navy shadow-lift"
          >
            <ArrowRight className="size-5 -rotate-45" />
          </span>
        </span>

        {/* Touch devices: bio summary always visible under the photo */}
        {!fill && (
          <span className="team-card-static p-5">
            <span className="line-clamp-3 block text-sm leading-relaxed text-body">{member.summary}</span>
            <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand">
              View profile <ArrowRight aria-hidden="true" className="size-4" />
            </span>
          </span>
        )}
      </m.span>
    </button>
  );
}
