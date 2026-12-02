"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Instrument_Serif, Manrope } from "next/font/google";
import { ArrowUpRight, Menu, X, Route } from "lucide-react";

const serif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
});

const sans = Manrope({
  subsets: ["latin"],
  display: "swap",
});

const navLinks = [
  { label: "Home", href: "#home" },
  { label: "Features", href: "#features" },
  { label: "How it works", href: "#how-it-works" },
];

const ease = [0.22, 1, 0.36, 1] as const;

// Height of the sticky header, used as the scroll stop offset
const HEADER_OFFSET = 72;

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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Lock body scroll while mobile menu is open + Escape + close on desktop resize
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth >= 768) setMenuOpen(false);
    };

    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      document.body.style.overflow = "";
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
    document.body.style.overflow = ""; // release immediately so scrolling works on mobile

    holdLock(900);
    window.scrollTo({ top: Math.max(top, 0), behavior: scrollBehavior() });
    history.replaceState(null, "", href);
  };

  // Logo: smooth scroll to top when already on the home page
  const onLogoClick = (e: MouseEvent<HTMLAnchorElement>) => {
    setMenuOpen(false);

    if (window.location.pathname === "/") {
      e.preventDefault();
      document.body.style.overflow = "";
      setActive("#home");
      holdLock(900);
      window.scrollTo({ top: 0, behavior: scrollBehavior() });
      history.replaceState(null, "", "/");
    }
  };

  return (
    <header
      className={`${sans.className} sticky top-0 z-50 transition-all duration-300 ${
        scrolled || menuOpen
          ? "border-b border-[#e3eae2] bg-white/95 shadow-[0_8px_30px_-18px_rgba(25,61,37,0.25)] backdrop-blur-xl"
          : "border-b border-transparent bg-[#f6f8f5]"
      }`}
    >
      <nav
        className={`mx-auto flex w-full max-w-[1240px] items-center justify-between px-5 transition-all duration-300 sm:px-8 lg:px-10 ${
          scrolled ? "h-[68px]" : "h-[80px]"
        }`}
      >
        {/* Logo */}
        <Link href="/" className="group flex items-center gap-3" onClick={onLogoClick}>
          <span className="relative grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-[#1d5b40] to-[#123a28] text-[#b7f56a] shadow-[0_8px_18px_-6px_rgba(23,76,53,0.6),inset_0_1px_0_rgba(255,255,255,0.18)] transition duration-300 group-hover:scale-105 group-hover:-rotate-3">
            <Route size={22} strokeWidth={2.3} />
          </span>

          <span className="leading-none">
            <span className="block text-[21px] font-extrabold tracking-[-0.04em] text-[#0f1f18]">
              FOVE<span className="text-[#5b9b47]">.</span>
            </span>
            <span
              className={`${serif.className} mt-1 block text-[13px] italic tracking-[0.02em] text-[#6b7d71]`}
            >
              Road Sense
            </span>
          </span>
        </Link>

        {/* Desktop links */}
        <div className="hidden items-center gap-1 rounded-full border border-[#e3eae2] bg-white/70 p-1 shadow-[0_1px_2px_rgba(20,50,30,0.04)] backdrop-blur md:flex">
          {navLinks.map((link) => {
            const isActive = active === link.href;
            return (
              <a
                key={link.label}
                href={link.href}
                onClick={(e) => goTo(e, link.href)}
                className={`relative rounded-full px-4 py-2 text-[13px] font-semibold transition-colors duration-200 ${
                  isActive
                    ? "text-[#174c35]"
                    : "text-[#647268] hover:text-[#174c35]"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="nav-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute inset-0 -z-10 rounded-full bg-[#eaf4e5]"
                  />
                )}
                <span className="relative">{link.label}</span>
              </a>
            );
          })}
        </div>

        {/* Desktop actions */}
        <div className="hidden items-center gap-6 md:flex">
          <Link
            href="/login"
            className="text-[13px] font-bold text-[#174c35] transition hover:text-[#5b9b47]"
          >
            Log in
          </Link>

          <Link
            href="/register"
            className="group inline-flex items-center justify-center gap-3 rounded-xl bg-[#174c35] px-7 py-4 font-heading text-sm font-bold tracking-[-0.015em] !text-white shadow-[0_14px_30px_-10px_rgba(23,76,53,0.6),inset_0_1px_0_rgba(255,255,255,0.12)] transition duration-300 hover:-translate-y-0.5 hover:bg-[#12402d]"
          >
            Get started
            <ArrowUpRight
              size={16}
              className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </Link>
        </div>

        {/* Mobile toggle */}
        <button
          type="button"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((v) => !v)}
          className="grid h-11 w-11 place-items-center rounded-xl border border-[#dfe8dc] bg-white/80 text-[#174c35] shadow-sm backdrop-blur transition active:scale-95 md:hidden"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={menuOpen ? "x" : "menu"}
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="grid place-items-center"
            >
              {menuOpen ? <X size={21} /> : <Menu size={21} />}
            </motion.span>
          </AnimatePresence>
        </button>
      </nav>

      {/* Mobile menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease }}
            className="overflow-hidden border-t border-[#e3eae2] bg-white/95 backdrop-blur-xl md:hidden"
          >
            <div className="mx-auto flex w-full max-w-[1240px] flex-col px-5 pb-6 pt-3 sm:px-8">
              {navLinks.map((link, i) => {
                const isActive = active === link.href;
                return (
                  <motion.a
                    key={link.label}
                    href={link.href}
                    onClick={(e) => goTo(e, link.href)}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.05 + i * 0.05, duration: 0.35, ease }}
                    className={`flex items-center justify-between border-b border-[#eef2ed] py-4 text-[15px] font-semibold transition-colors ${
                      isActive ? "text-[#174c35]" : "text-[#405348]"
                    }`}
                  >
                    {link.label}
                    <span
                      className={`h-1.5 w-1.5 rounded-full transition ${
                        isActive ? "bg-[#5b9b47]" : "bg-transparent"
                      }`}
                    />
                  </motion.a>
                );
              })}

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.35, ease }}
                className="mt-5 flex gap-3"
              >
                <Link
                  href="/login"
                  onClick={() => setMenuOpen(false)}
                  className="flex-1 rounded-xl border border-[#d6e1d6] bg-white py-3.5 text-center text-sm font-bold text-[#174c35]"
                >
                  Log in
                </Link>

                <Link
                  href="/register"
                  onClick={() => setMenuOpen(false)}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#174c35] py-3.5 text-sm font-semibold text-white shadow-[0_12px_26px_-10px_rgba(23,76,53,0.65)]"
                >
                  Get started
                  <ArrowUpRight size={15} />
                </Link>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}