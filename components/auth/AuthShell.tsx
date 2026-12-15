
"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";

import Logo from "@/components/Logo";

const ease = [0.22, 1, 0.36, 1] as const;

type Props = {
  title: string;
  highlight: string;
  subtitle: React.ReactNode;
  children: React.ReactNode;
  footer: React.ReactNode;
};

const roads = [
  {
    d: "M-40 760 C 160 640, 320 760, 480 620 S 720 520, 860 560",
    w: 46,
  },
  {
    d: "M120 -40 C 180 220, 90 420, 200 640 S 260 900, 240 1040",
    w: 30,
  },
  {
    d: "M620 -40 C 580 200, 700 380, 600 560 S 520 860, 600 1040",
    w: 30,
  },
  {
    d: "M-40 260 C 200 300, 420 200, 860 300",
    w: 24,
  },
];

function BackdropMap() {
  return (
    <svg
      viewBox="0 0 800 1000"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 h-full w-full"
      aria-hidden="true"
    >
      <g fill="none" strokeLinecap="round">
        {roads.map((road) => (
          <path
            key={road.d}
            d={road.d}
            stroke="#17472f"
            strokeWidth={road.w}
          />
        ))}

        {roads.map((road) => (
          <path
            key={`c-${road.d}`}
            d={road.d}
            stroke="rgba(183,245,106,0.3)"
            strokeWidth="1.5"
            strokeDasharray="6 12"
          />
        ))}
      </g>
    </svg>
  );
}

function Pin({
  left,
  top,
  color,
  delay,
}: {
  left: string;
  top: string;
  color: string;
  delay: number;
}) {
  return (
    <span
      className="absolute -translate-x-1/2 -translate-y-1/2"
      style={{ left, top }}
      aria-hidden="true"
    >
      <motion.span
        className="relative block"
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{
          delay,
          type: "spring",
          stiffness: 260,
          damping: 16,
        }}
      >
        {/* Pin glow */}
        <span
          className="absolute -inset-3 rounded-full opacity-25"
          style={{ backgroundColor: color }}
        />

        {/* Pin indicator */}
        <span
          className="relative block h-3.5 w-3.5 rounded-full border-2 border-white/90"
          style={{ backgroundColor: color }}
        />
      </motion.span>
    </span>
  );
}

export default function AuthShell({
  title,
  highlight,
  subtitle,
  children,
  footer,
}: Props) {
  return (
    <main className="grid min-h-screen bg-canvas lg:grid-cols-2">
      {/* =========================================
          BRAND PANEL
      ========================================= */}
      <aside className="relative hidden overflow-hidden bg-deep text-white lg:block">
        <div className="sticky top-0 h-screen overflow-hidden">
          {/* Decorative road map */}
          <BackdropMap />

          {/* Animated location markers */}
          <Pin
            left="82%"
            top="26%"
            color="#e59b43"
            delay={0.5}
          />

          <Pin
            left="76%"
            top="55%"
            color="#dc5d4d"
            delay={0.65}
          />

          <Pin
            left="17%"
            top="27%"
            color="#7fc389"
            delay={0.8}
          />

          {/* Brand content */}
          <div className="relative z-10 flex h-full flex-col p-12 xl:p-16">
            {/* Logo */}
            <div className="shrink-0">
              <Logo tone="dark" />
            </div>

            {/* Vertically centered brand message */}
            <div className="flex flex-1 items-center">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.8,
                  delay: 0.2,
                  ease,
                }}
                className="max-w-[540px]"
              >
                <h2 className="text-[clamp(2.4rem,3.8vw,3.75rem)] leading-[1.12] tracking-[-0.045em]">
                  Every report is a step toward{" "}
                  <span className="accent-serif font-normal text-lime">
                    safer roads.
                  </span>
                </h2>

                <p className="mt-6 max-w-[420px] text-[16px] leading-[1.8] text-[#c1d0c5]">
                  Document road hazards with photos and location,
                  then follow each report from submission to
                  verification.
                </p>

                {/* Brand supporting statement */}
                <div className="mt-9 flex items-center gap-3">
                  <span className="h-px w-9 bg-lime/70" />

                  <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#c1d0c5]">
                    Building safer journeys together
                  </span>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </aside>

      {/* =========================================
          AUTHENTICATION PANEL
      ========================================= */}
      <section className="flex min-w-0 flex-col px-5 py-5 sm:px-10 lg:px-16 lg:py-12">
        {/* Header */}
        <header className="flex items-center justify-between">
          {/* Mobile logo */}
          <div className="lg:hidden">
            <Logo />
          </div>

          {/* Home navigation */}
          <Link
            href="/"
            className="ml-auto inline-flex items-center gap-2 rounded-lg py-2 text-[14px] font-medium text-muted outline-none transition-colors duration-200 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-4"
          >
            <ArrowLeft size={15} aria-hidden="true" />
            <span>Home</span>
          </Link>
        </header>

        {/* Form container */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.5,
            ease,
          }}
          className="mx-auto flex w-full max-w-[420px] flex-1 flex-col justify-center py-10"
        >
          {/* Form heading */}
          <div>
            <h1 className="text-[clamp(2rem,3.4vw,2.6rem)] leading-[1.15] tracking-[-0.045em]">
              {title}{" "}
              <span className="accent-serif font-normal text-brand">
                {highlight}
              </span>
            </h1>

            <p className="mt-3.5 text-[15px] leading-[1.75] text-body">
              {subtitle}
            </p>
          </div>

          {/* Form content */}
          <div className="mt-8 w-full">
            {children}
          </div>

          {/* Footer */}
          <div className="mt-7 text-center text-[14px] leading-relaxed text-body">
            {footer}
          </div>
        </motion.div>
      </section>
    </main>
  );
}
