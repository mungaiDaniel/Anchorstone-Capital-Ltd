"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, m } from "motion/react";
import { lockScroll } from "@/lib/lenis";
import { cssEase, duration, ease, stagger } from "@/lib/motion";
import { ArrowRight, ChevronDown } from "lucide-react";
import { nav, type NavItem } from "@/content/site";
import { Icon } from "@/components/ui/Icon";
import { ApplyButton } from "@/components/modal/ApplyButton";
import { Logo } from "./Logo";

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';
const slug = (s: string) => s.replace(/\W+/g, "-").toLowerCase();

export function Header() {
  const pathname = usePathname();
  const [scrollY, setScrollY] = useState(0);
  /** After 40px of scroll the header turns white with a soft shadow. */
  const scrolled = scrollY > 40;
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState<string | null>(null);
  const navRef = useRef<HTMLUListElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const busyRef = useRef(false);
  useEffect(() => {
    busyRef.current = menuOpen || openKey !== null;
  }, [menuOpen, openKey]);

  // Scroll: solid/transparent state, and hide on scroll down (past the hero) / show on scroll up.
  useEffect(() => {
    let last = window.scrollY;
    // The hero is the first <section> on the page; "past the hero" = below its bottom edge.
    const heroBottom = () => {
      const hero = document.querySelector("main section");
      return hero ? hero.getBoundingClientRect().bottom + window.scrollY : 480;
    };
    const onScroll = () => {
      const y = window.scrollY;
      setScrollY(y);
      if (busyRef.current || y <= Math.max(120, heroBottom() - 80)) setHidden(false);
      else if (y > last + 4) setHidden(true);
      else if (y < last - 4) setHidden(false);
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close menus after navigation (adjust state during render, not in an effect).
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMenuOpen(false);
    setOpenKey(null);
  }

  // Desktop dropdowns: close on outside click / Escape (focus returns to the trigger).
  useEffect(() => {
    if (!openKey) return;
    const onPointer = (e: PointerEvent) => {
      if (!navRef.current?.contains(e.target as Node)) setOpenKey(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        navRef.current?.querySelector<HTMLElement>(`[data-trigger="${openKey}"]`)?.focus();
        setOpenKey(null);
      }
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [openKey]);

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
    toggleRef.current?.focus();
  }, []);

  // Mobile drawer: lock scroll, trap focus, close on Escape.
  useEffect(() => {
    if (!menuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const unlock = lockScroll();
    const panel = menuRef.current;
    panel?.querySelector<HTMLElement>(FOCUSABLE)?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return closeMenu();
      if (e.key !== "Tab" || !panel) return;
      const items = [toggleRef.current, ...panel.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(Boolean) as HTMLElement[];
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
      document.body.style.overflow = prev;
      unlock();
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen, closeMenu]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  // Transparent with white text over the navy hero (and over the navy mobile panel); white with dark text once scrolled.
  const dark = !scrolled || menuOpen;
  // Thin underline grows left to right on hover and stays on the current page (brand blue; white on navy).
  const linkCls = (active: boolean) =>
    `relative py-1 text-sm font-semibold transition-colors duration-(--motion-fast) after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:transition-transform after:duration-(--motion-base) after:ease-(--motion-ease) hover:after:scale-x-100 focus-visible:after:scale-x-100 ${
      active ? "after:scale-x-100" : "after:scale-x-0"
    } ${
      dark
        ? `after:bg-white ${active ? "text-white" : "text-brand-100 hover:text-white"}`
        : `after:bg-brand ${active ? "text-brand" : "text-body hover:text-brand"}`
    }`;

  const focusFirst = (id: string) => requestAnimationFrame(() => document.querySelector<HTMLElement>(`#${id} a`)?.focus());
  const onMenuKey = (e: React.KeyboardEvent<HTMLUListElement>) => {
    const links = [...e.currentTarget.querySelectorAll<HTMLElement>("a[href]")];
    const i = links.indexOf(document.activeElement as HTMLElement);
    const to = e.key === "ArrowDown" ? (i + 1) % links.length : e.key === "ArrowUp" ? (i - 1 + links.length) % links.length : e.key === "Home" ? 0 : e.key === "End" ? links.length - 1 : -1;
    if (to < 0) return;
    e.preventDefault();
    links[to]?.focus();
  };

  const desktopItem = (item: NavItem) => {
    if (!item.children) {
      return (
        <li key={item.href}>
          <Link
            href={item.href}
            aria-current={pathname === item.href ? "page" : undefined}
            className={linkCls(isActive(item.href))}
          >
            {item.label}
          </Link>
        </li>
      );
    }
    const open = openKey === item.label;
    const menuId = `menu-${slug(item.label)}`;
    return (
      <li
        key={item.href}
        className="relative"
        onBlur={(e) => {
          // Tabbing out of the trigger + menu closes it.
          if (open && !e.currentTarget.contains(e.relatedTarget as Node | null)) setOpenKey(null);
        }}
      >
        <button
          type="button"
          data-trigger={item.label}
          aria-expanded={open}
          aria-controls={menuId}
          aria-haspopup="true"
          onClick={(e) => {
            setOpenKey(open ? null : item.label);
            // Enter / Space (click with no pointer) moves focus into the menu.
            if (!open && e.detail === 0) focusFirst(menuId);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setOpenKey(item.label);
              focusFirst(menuId);
            }
          }}
          className={`inline-flex items-center gap-1 ${linkCls(isActive(item.href))}`}
        >
          {item.label}
          <ChevronDown aria-hidden="true" className={`size-4 transition-transform ${open ? "rotate-180" : ""}`} />
        </button>
        <AnimatePresence>
          {open && (
            <m.ul
              id={menuId}
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: duration.fast, ease: ease.out }}
              onKeyDown={onMenuKey}
              className={`absolute top-full mt-3 rounded-2xl border border-line bg-white p-2 shadow-lift ${
                item.mega ? "left-1/2 w-[34rem] -translate-x-1/2" : "left-0 w-60"
              }`}
            >
              {item.children.map((c, i) => (
                <m.li
                  key={c.href}
                  initial={item.mega ? { opacity: 0, y: -8 } : false}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: duration.fast, ease: ease.out, delay: item.mega ? i * stagger.items : 0 }}
                >
                  <Link href={c.href} className="flex items-start gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-tint focus-visible:bg-tint">
                    {c.icon && (
                      <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-tint text-brand">
                        <Icon name={c.icon} className="size-5" />
                      </span>
                    )}
                    <span>
                      <span className="block text-sm font-semibold text-ink">{c.label}</span>
                      {c.text && <span className="mt-0.5 block text-xs leading-snug text-muted">{c.text}</span>}
                    </span>
                  </Link>
                </m.li>
              ))}
              {item.mega && (
                <li className="mt-1 border-t border-line pt-1">
                  <Link
                    href={item.href}
                    className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-brand hover:bg-tint"
                  >
                    View all products <ArrowRight aria-hidden="true" className="size-4" />
                  </Link>
                </li>
              )}
            </m.ul>
          )}
        </AnimatePresence>
      </li>
    );
  };

  return (
    <>
      <header
        onFocusCapture={() => setHidden(false)}
        className={`fixed inset-x-0 z-50 ${scrolled && !menuOpen ? "bg-white shadow-soft" : "bg-transparent shadow-none"}`}
        style={{
          // Sits under the 36px top bar, then rides up to the very top with the scroll; hides by sliding out.
          // Only `transform` changes while scrolling (no layout work).
          top: "36px",
          transform: hidden ? "translateY(calc(-100% - 36px))" : `translateY(${-Math.min(scrollY, 36)}px)`,
          // the 0.3s slide only applies to hide/show; following the first 36px of scroll must be instant
          transition: `transform ${scrollY >= 36 ? 0.3 : 0}s ${cssEase(ease.out)}, background-color ${duration.fast}s ease, box-shadow ${duration.fast}s ease`,
        }}
      >
        <nav
          aria-label="Main"
          className={`mx-auto flex max-w-7xl items-center justify-between gap-6 h-[4.5rem] px-4 sm:px-6 lg:px-8`}
        >
          <Logo tone={dark ? "dark" : "light"} compact crossfade />

          <ul ref={navRef} className="hidden items-center gap-6 lg:flex xl:gap-7">
            {nav.map(desktopItem)}
          </ul>

          <div className="flex items-center gap-2">
            <ApplyButton arrow variant={dark ? "light" : "primary"} className="hidden !rounded-full sm:inline-flex">
              Apply for a Loan
            </ApplyButton>
            <button
              ref={toggleRef}
              type="button"
              className={`relative inline-flex size-11 items-center justify-center rounded-full transition-colors duration-(--motion-fast) lg:hidden ${
                dark ? "text-white hover:bg-white/10" : "text-ink hover:bg-tint"
              }`}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              onClick={() => setMenuOpen((v) => !v)}
            >
              {/* Hamburger morphs into an X */}
              <span aria-hidden="true" className="relative block h-4 w-6">
                <span className={`absolute inset-x-0 h-0.5 rounded-full bg-current transition-all duration-(--motion-fast) ease-(--motion-ease) ${menuOpen ? "top-1/2 -translate-y-1/2 rotate-45" : "top-0"}`} />
                <span className={`absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 rounded-full bg-current transition-opacity duration-(--motion-fast) ${menuOpen ? "opacity-0" : "opacity-100"}`} />
                <span className={`absolute inset-x-0 h-0.5 rounded-full bg-current transition-all duration-(--motion-fast) ease-(--motion-ease) ${menuOpen ? "top-1/2 -translate-y-1/2 -rotate-45" : "bottom-0"}`} />
              </span>
            </button>
          </div>
        </nav>
      </header>

      {/* Outside <header>: its backdrop-filter would otherwise become the containing block for this fixed panel. */}
      <AnimatePresence>
        {menuOpen && (
          <m.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: duration.base, ease: ease.out }}
            id="mobile-menu"
            ref={menuRef}
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            data-lenis-prevent
            className="on-dark fixed inset-0 z-40 overflow-y-auto bg-navy px-5 pt-28 pb-10 text-white lg:hidden"
          >
            <ul className="flex flex-col">
              {nav.map((item, i) => (
                <m.li
                  key={item.href}
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: duration.base, ease: ease.out, delay: duration.fast + i * stagger.items }}
                  className="border-b border-white/15"
                >
                  {item.children ? (
                    <>
                      <button
                        type="button"
                        aria-expanded={mobileOpen === item.label}
                        aria-controls={`m-${slug(item.label)}`}
                        onClick={() => setMobileOpen(mobileOpen === item.label ? null : item.label)}
                        className="flex w-full items-center justify-between py-4 font-heading text-2xl text-white"
                      >
                        {item.label}
                        <ChevronDown aria-hidden="true" className={`size-5 transition-transform ${mobileOpen === item.label ? "rotate-180" : ""}`} />
                      </button>
                      {mobileOpen === item.label && (
                        <ul id={`m-${slug(item.label)}`} className="pb-3 pl-2">
                          {item.children.map((c) => (
                            <li key={c.href}>
                              <Link href={c.href} className="flex items-center gap-3 py-2.5 text-brand-100 hover:text-white">
                                {c.icon && <Icon name={c.icon} className="size-5 text-brand-200" />}
                                {c.label}
                              </Link>
                            </li>
                          ))}
                          {item.mega && (
                            <li>
                              <Link href={item.href} className="block py-2.5 font-semibold text-white">
                                View all products →
                              </Link>
                            </li>
                          )}
                        </ul>
                      )}
                    </>
                  ) : (
                    <Link href={item.href} aria-current={pathname === item.href ? "page" : undefined} className="block py-4 font-heading text-2xl text-white">
                      {item.label}
                    </Link>
                  )}
                </m.li>
              ))}
            </ul>
            <m.div
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: duration.base, ease: ease.out, delay: duration.fast + nav.length * stagger.items }}
            >
              <ApplyButton size="lg" arrow variant="light" className="mt-8 w-full">
                Apply for a Loan
              </ApplyButton>
            </m.div>
          </m.div>
        )}
      </AnimatePresence>
    </>
  );
}
