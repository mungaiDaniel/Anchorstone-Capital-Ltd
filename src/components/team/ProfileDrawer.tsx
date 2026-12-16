"use client";

import Image from "next/image";
import { AnimatePresence, m } from "motion/react";
import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import type { TeamMember } from "@/content/site";
import { teamBlur } from "@/content/teamBlur";
import { duration, ease } from "@/lib/motion";
import { lockScroll } from "@/lib/lenis";
import { useMediaQuery } from "@/lib/useMediaQuery";
import { Pill } from "@/components/ui/Pill";

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Full profile: a drawer from the right on tablet/desktop, a bottom sheet modal on phones.
 * Focus is trapped, Escape / backdrop / close button dismiss it, and Lenis + page scroll are locked while open.
 */
export function ProfileDrawer({ member, onClose }: { member: TeamMember | null; onClose: () => void }) {
  const desktop = useMediaQuery("(min-width: 768px)");
  return (
    <AnimatePresence>
      {member && <Panel key={member.slug} member={member} onClose={onClose} desktop={desktop} />}
    </AnimatePresence>
  );
}

function Panel({ member, onClose, desktop }: { member: TeamMember; onClose: () => void; desktop: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const release = lockScroll();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== "Tab") return;
      const items = [...(ref.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? [])];
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      release();
    };
  }, [onClose]);

  const t = { duration: duration.base, ease: ease.out };
  return (
    <div className="fixed inset-0 z-[60]">
      <m.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: duration.fast, ease: ease.out }}
        onClick={onClose}
        aria-hidden="true"
        className="absolute inset-0 bg-navy/60 backdrop-blur-sm"
      />
      <m.div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby="profile-title"
        data-lenis-prevent
        initial={desktop ? { x: "100%" } : { y: "100%" }}
        animate={{ x: 0, y: 0 }}
        exit={desktop ? { x: "100%" } : { y: "100%" }}
        transition={t}
        className={`absolute overflow-y-auto overscroll-contain bg-white shadow-lift ${
          desktop ? "inset-y-0 right-0 w-full max-w-xl" : "inset-x-0 bottom-0 max-h-[92svh] rounded-t-3xl"
        }`}
      >
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close profile"
          className="absolute top-4 right-4 z-10 inline-flex size-11 items-center justify-center rounded-full bg-white text-navy shadow-lift focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          <X aria-hidden="true" className="size-5" />
        </button>

        <div className="relative aspect-[4/5] max-h-[60svh] w-full bg-tint md:max-h-none">
          <Image
            src={member.photo.src}
            alt={member.photo.alt}
            fill
            sizes="(min-width: 768px) 576px, 100vw"
            placeholder={teamBlur[member.photo.src] ? "blur" : "empty"}
            blurDataURL={teamBlur[member.photo.src]}
            className="object-cover"
            style={{ objectPosition: member.photo.position }}
          />
        </div>

        <div className="p-6 sm:p-8">
          <p className="eyebrow text-brand">{member.role}</p>
          <h2 id="profile-title" className="mt-2 text-3xl">
            {member.name}
          </h2>
          <p className="mt-4 leading-relaxed text-body">{member.summary}</p>

          {member.tags && (
            <ul className="mt-6 flex flex-wrap gap-2" aria-label="Credentials">
              {member.tags.map((tag) => (
                <li key={tag}>
                  <Pill>{tag}</Pill>
                </li>
              ))}
            </ul>
          )}

          {member.highlights && (
            <section className="mt-8" aria-labelledby="career-h">
              <h3 id="career-h" className="text-xl">
                Career highlights
              </h3>
              <ol className="mt-4 space-y-4 border-l border-line pl-5">
                {member.highlights.map((h) => (
                  <li key={h.title + h.org} className="relative">
                    <span aria-hidden="true" className={`absolute top-1.5 -left-[1.6rem] size-2.5 rounded-full ${h.current ? "bg-brand" : "bg-brand-300"}`} />
                    <p className="font-semibold text-ink">{h.title}</p>
                    <p className="text-sm text-brand">{h.org}</p>
                    <p className="mt-1 text-sm text-body">{h.detail}</p>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {member.education && (
            <section className="mt-8" aria-labelledby="edu-h">
              <h3 id="edu-h" className="text-xl">
                Education &amp; credentials
              </h3>
              <ul className="mt-4 space-y-2">
                {member.education.map((e) => (
                  <li key={e} className="rounded-xl bg-tint px-4 py-3 text-sm text-ink">
                    {e}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {member.quote && (
            <blockquote className="mt-8 border-l-4 border-brand pl-4 font-heading text-xl leading-snug text-ink">&ldquo;{member.quote}&rdquo;</blockquote>
          )}
        </div>
      </m.div>
    </div>
  );
}
