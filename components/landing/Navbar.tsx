"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import Logo from "@/components/Logo";

const navLinks = [
  { label: "Home", href: "#home" },
  { label: "Features", href: "#features" },
  { label: "How it works", href: "#how-it-works" },
];

const ease = [0.22, 1, 0.36, 1] as const;

// Height of the sticky header, used as the scroll stop offset
const HEADER_OFFSET = 64;

const setScrollLock = (locked: boolean) => {
  document.body.style.overflow = locked ? "hidden" : "";
};

const scrollBehavior = (): ScrollBehavior =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? "auto"
    : "smooth";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("#home");

  // While a click-triggered scroll is running, don't let scroll tracking
  // change the active link (prevents flicker through in-between sections)
  const lockRef = useRef(false);
  const lockTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const syncRef = useRef<(() => void) | null>(null);

  const holdLock = (ms: number) => {
    lockRef.current = true;
    if (lockTimer.current) clearTimeout(lockTimer.current);
    lockTimer.current = setTimeout(() => {
      lockRef.current = false;
      syncRef.current?.();
    }, ms);
  };

  // Scroll state + active section tracking (position based)
  useEffect(() => {
    const getActive = () => {
      const line = window.innerHeight * 0.35;
      let current = navLinks[0].href;

      for (const link of navLinks) {
        const el = document.querySelector(link.href);
        if (el && el.getBoundingClientRect().top <= line) {
          current = link.href;
        }
      }
      return current;
    };

    const sync = () => setActive(getActive());
    syncRef.current = sync;

    let ticking = false;

    const onScroll = () => {
      setScrolled(window.scrollY > 12);

      if (lockRef.current) {
        holdLock(150); // extend until the scroll actually stops
        return;
      }

      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        sync();
        ticking = false;
      });
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", sync);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", sync);
      if (lockTimer.current) clearTimeout(lockTimer.current);
    };
  }, []);

  // Lock body scroll while mobile menu is open + Escape + close on desktop resize
  useEffect(() => {
    setScrollLock(menuOpen);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth >= 768) setMenuOpen(false);
    };

    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      setScrollLock(false);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [menuOpen]);

  // Smooth scroll to a section
  const goTo = (e: MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();

    const el = document.querySelector(href);
    if (!el) return;

    const top =
      href === "#home"
        ? 0
        : el.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET;

    setActive(href);
    setMenuOpen(false);
    setScrollLock(false); // release immediately so scrolling works on mobile

    holdLock(900);
    window.scrollTo({ top: Math.max(top, 0), behavior: scrollBehavior() });
    history.replaceState(null, "", href);
  };

  // Logo: smooth scroll to top when already on the home page
  const onLogoClick = (e: MouseEvent<HTMLAnchorElement>) => {
    setMenuOpen(false);

    if (window.location.pathname === "/") {
      e.preventDefault();
      setScrollLock(false);
      setActive("#home");
      holdLock(900);
      window.scrollTo({ top: 0, behavior: scrollBehavior() });
      history.replaceState(null, "", "/");
    }
  };

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-colors duration-200 ${
        scrolled || menuOpen
          ? "border-line bg-canvas/95 backdrop-blur-md"
          : "border-transparent bg-canvas"
      }`}
    >
      <nav
        aria-label="Main"
        className="wrap flex h-16 items-center justify-between md:h-[72px]"
      >
        <Logo onClick={onLogoClick} />

        {/* Desktop links */}
        <div className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => {
            const isActive = active === link.href;
            return (
              <a
                key={link.label}
                href={link.href}
                aria-current={isActive ? "location" : undefined}
                onClick={(e) => goTo(e, link.href)}
                className={`relative py-2 text-[14px] font-medium transition-colors ${
                  isActive ? "text-ink" : "text-muted hover:text-ink"
                }`}
              >
                {link.label}
                {isActive && (
                  <motion.span
                    layoutId="nav-underline"
                    transition={{ duration: 0.3, ease }}
                    className="absolute inset-x-0 bottom-0.5 h-0.5 rounded-full bg-brand"
                  />
                )}
              </a>
            );
          })}
        </div>

        {/* Desktop actions */}
        <div className="hidden items-center gap-6 md:flex">
          <Link
            href="/login"
            className="py-2 text-[14px] font-medium text-ink transition-colors hover:text-brand"
          >
            Log in
          </Link>
          <Link href="/register" className="btn btn-primary min-h-10 px-[18px]">
            Get started
          </Link>
        </div>

        {/* Mobile toggle */}
        <button
          type="button"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((v) => !v)}
          className="-mr-2.5 grid h-11 w-11 place-items-center text-ink md:hidden"
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>

      {/* Mobile menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease }}
            className="overflow-hidden border-t border-line md:hidden"
          >
            <div className="wrap flex flex-col pb-6 pt-2">
              {navLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={(e) => goTo(e, link.href)}
                  className={`border-b border-line py-4 text-[16px] font-medium ${
                    active === link.href ? "text-ink" : "text-muted"
                  }`}
                >
                  {link.label}
                </a>
              ))}

              <div className="mt-6 grid grid-cols-2 gap-3">
                <Link
                  href="/login"
                  onClick={() => setMenuOpen(false)}
                  className="btn btn-secondary"
                >
                  Log in
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMenuOpen(false)}
                  className="btn btn-primary"
                >
                  Get started
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
