"use client";

import { useEffect, useState } from "react";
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
  { label: "About", href: "#about" },
  { label: "Features", href: "#features" },
  { label: "How it works", href: "#how-it-works" },
];

const ease = [0.22, 1, 0.36, 1] as const;

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("#home");

  // Scroll state
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Active section tracking
  useEffect(() => {
    const sections = navLinks
      .map((l) => document.querySelector(l.href))
      .filter(Boolean) as Element[];

    if (!sections.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(`#${entry.target.id}`);
        });
      },
      { rootMargin: "-40% 0px -55% 0px", threshold: 0 }
    );

    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  // Lock scroll + Escape + close on desktop resize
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
        <Link
          href="/"
          className="group flex items-center gap-3"
          onClick={() => setMenuOpen(false)}
        >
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
                onClick={() => setActive(link.href)}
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
            className="group inline-flex items-center gap-2 rounded-xl bg-[#174c35] px-5 py-3 text-[13px] font-semibold tracking-wide text-white shadow-[0_12px_26px_-10px_rgba(23,76,53,0.65),inset_0_1px_0_rgba(255,255,255,0.12)] transition duration-300 hover:-translate-y-0.5 hover:bg-[#12402d]"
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
                    onClick={() => {
                      setActive(link.href);
                      setMenuOpen(false);
                    }}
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